import { LavalinkManager } from "devcodes-lavalink";
import fs from "fs";
import path from "path";
import { textChannelByGuildId } from "./store.js";
import { getEmoji } from "./emoji.js";
import { createNowPlayingEmbed, createTrackErrorEmbed } from "../v2/ui/embeds.js";
import { onTrackStartUpdateLyrics, disableLyricsOverlay } from "../v2/ui/lyricsOverlay.js";
import { v2ChannelEmbedMessage, v2ChannelMessage } from "../v2/ui/containers.js";

export function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms < 0) return "0:00";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function setupLavalink(client) {
  const DEFAULT_SEARCH_PLATFORM = process.env.SEARCH_PLATFORM ?? "ytsearch";

  const nodes = loadLavalinkNodes();
  console.log(`[Lavalink] Loaded ${nodes.length} node(s)`);

  const manager = new LavalinkManager({
    nodes,
    defaultSearchPlatform: DEFAULT_SEARCH_PLATFORM,
    persistencePath: false,
    autoResume: false,
    retryAmount: 3,
    retryDelay: 1000,
    send: (guildId, payload) => {
      client.guilds.cache.get(guildId)?.shard?.send(payload);
    }
  });

  manager.on("nodeReady", (node, sessionId, resumed) => {
    console.log(`[Lavalink] ✓ Node ready: ${node.identifier} (session=${sessionId}, resumed=${Boolean(resumed)})`);
  });

  manager.on("nodeConnect", (node) => {
    console.log(`[Lavalink] Connecting to node: ${node.identifier}`);
  });

  manager.on("nodeDisconnect", (node, reason) => {
    console.log(`[Lavalink] Node disconnected: ${node.identifier}, reason:`, reason);
  });

  manager.on("nodeError", (node, error) => {
    console.error(`[Lavalink] ✗ Node error: ${node.identifier}`, error);
  });

  manager.on("trackError", async (player, track, exception) => {
    console.error(`[Lavalink] ✗ Track error (guild=${player.guildId})`);
    console.error(`[Lavalink]   Track: ${track?.info?.title ?? "Unknown"} by ${track?.info?.author ?? "Unknown"}`);
    console.error(`[Lavalink]   URI: ${track?.info?.uri}`);
    console.error(`[Lavalink]   Exception:`, JSON.stringify(exception, null, 2));

    const channelId = textChannelByGuildId.get(player.guildId);
    if (!channelId) return;
    const channel = await client.channels.fetch(channelId).catch(() => null);
    if (!channel || !channel.isTextBased()) return;

    const message = extractErrorMessage(exception);
    const embed = createTrackErrorEmbed({ track, message });
    await channel.send(v2ChannelEmbedMessage(embed)).catch(() => {});

    if (shouldAttemptFallback(player.guildId, track, message)) {
      console.log(`[Lavalink] Attempting fallback for track...`);
      const ok = await attemptFallbackSearch(manager, player, track);
      if (ok) {
        console.log(`[Lavalink] ✓ Fallback successful`);
        await channel.send(v2ChannelMessage(`${getEmoji("success")} Switched to an alternative source for this track.`)).catch(() => {});
      } else {
        console.log(`[Lavalink] ✗ Fallback failed`);
        await channel.send(v2ChannelMessage(`${getEmoji("error")} Could not find an alternative source. The content may be restricted or unavailable.`)).catch(() => {});
      }
    }
  });

  manager.on("trackStart", async (player, track) => {
    console.log(`[Lavalink] ♪ Track started (guild=${player.guildId}): ${track.info.title}`);
    console.log(`[Lavalink]   Author: ${track.info.author}`);
    console.log(`[Lavalink]   Duration: ${formatDuration(track.info.length)}`);
    console.log(`[Lavalink]   URI: ${track.info.uri}`);
    
    const channelId = textChannelByGuildId.get(player.guildId);
    if (!channelId) return;
    const channel = await client.channels.fetch(channelId).catch(() => null);
    if (!channel || !channel.isTextBased()) return;

    const embed = createNowPlayingEmbed({ track, player: null });
    channel.send(v2ChannelEmbedMessage(embed)).catch(() => {});
    onTrackStartUpdateLyrics({ client, manager, player, track }).catch(() => {});
  });

  manager.on("trackEnd", (player, track, reason) => {
    console.log(`[Lavalink] Track ended (guild=${player.guildId}): ${track.info.title}, reason: ${reason}`);
  });

  manager.on("trackStuck", (player, track, thresholdMs) => {
    console.error(`[Lavalink] ✗ Track stuck (guild=${player.guildId}): ${track.info.title}, threshold: ${thresholdMs}ms`);
  });

  manager.on("queueEnd", async (player) => {
    console.log(`[Lavalink] Queue ended (guild=${player.guildId})`);
    
    const channelId = textChannelByGuildId.get(player.guildId);
    if (channelId) {
      const channel = await client.channels.fetch(channelId).catch(() => null);
      if (channel && channel.isTextBased()) {
        channel.send(v2ChannelMessage(`${getEmoji('stop')} Queue ended.`)).catch(() => {});
      }
    }
    textChannelByGuildId.delete(player.guildId);
    disableLyricsOverlay({ guildId: player.guildId, client }).catch(() => {});
    player.destroy().catch(() => {});
  });

  return manager;
}

const fallbackAttemptedByGuildId = new Map();

function shouldAttemptFallback(guildId, track, message) {
  const msg = (message ?? "").toLowerCase();
  const uri = track?.info?.uri ?? "";
  if (typeof uri !== "string") return false;
  
  const isYouTube = uri.includes("youtube.com") || uri.includes("youtu.be");
  if (!isYouTube) return false;
  
  // Attempt fallback for common YouTube errors
  const shouldFallback = 
    msg.includes("requires login") ||
    msg.includes("age restricted") ||
    msg.includes("not available") ||
    msg.includes("unavailable") ||
    msg.includes("403") ||
    msg.includes("429");
  
  if (!shouldFallback) return false;
  
  const last = fallbackAttemptedByGuildId.get(guildId);
  if (last === uri) return false;
  
  fallbackAttemptedByGuildId.set(guildId, uri);
  return true;
}

async function attemptFallbackSearch(manager, player, track) {
  const title = track?.info?.title;
  const author = track?.info?.author;
  if (!title) return false;

  console.log(`[Fallback] Searching for alternative: ${title} by ${author || "Unknown"}`);

  // Build search query
  const baseQuery = author ? `${title} ${author}` : title;
  
  // Try multiple platforms
  const platforms = [
    "ytsearch",
    "ytmsearch", // YouTube Music
    "scsearch",  // SoundCloud
    "spsearch"   // Spotify (if supported by node)
  ];
  
  for (const platform of platforms) {
    const query = `${platform}:${baseQuery}`;
    console.log(`[Fallback] Trying ${platform}: ${query}`);
    
    try {
      const result = await manager.search(query);
      
      if (!result) {
        console.log(`[Fallback] ${platform}: No result`);
        continue;
      }
      
      if (result.loadType === "empty" || result.loadType === "error") {
        console.log(`[Fallback] ${platform}: ${result.loadType}`);
        continue;
      }
      
      const replacement = result.tracks?.[0];
      if (!replacement) {
        console.log(`[Fallback] ${platform}: No tracks`);
        continue;
      }
      
      console.log(`[Fallback] ${platform}: Found "${replacement.info.title}" by ${replacement.info.author}`);
      
      // Try to play the replacement
      try {
        await player.play(replacement);
        console.log(`[Fallback] ✓ Successfully playing alternative from ${platform}`);
        return true;
      } catch (playError) {
        console.error(`[Fallback] ${platform}: Play error:`, playError);
        continue;
      }
    } catch (error) {
      console.error(`[Fallback] ${platform}: Search error:`, error);
      continue;
    }
  }
  
  console.log(`[Fallback] ✗ All platforms exhausted`);
  return false;
}

function extractErrorMessage(exception) {
  if (!exception) return "Unknown error";
  if (typeof exception === "string") return exception;
  if (typeof exception?.message === "string") return exception.message;
  if (typeof exception?.cause === "string") return exception.cause;
  try {
    return JSON.stringify(exception);
  } catch {
    return "Unknown error";
  }
}

function loadLavalinkNodes() {
  const configPath = path.join(process.cwd(), "lavalinks.json");
  try {
    const raw = fs.readFileSync(configPath, "utf-8");
    const parsed = JSON.parse(raw);
    const nodes = Array.isArray(parsed?.nodes) ? parsed.nodes : null;
    if (!nodes || nodes.length === 0) {
      throw new Error("lavalinks.json must contain a non-empty \"nodes\" array");
    }
    const normalized = nodes.map((n) => ({
      host: n.host,
      port: Number(n.port),
      password: n.password,
      secure: Boolean(n.secure)
    }));
    for (const n of normalized) {
      if (!n.host || !n.password) {
        throw new Error("Each node in lavalinks.json must include host and password");
      }
      if (!Number.isFinite(n.port)) {
        throw new Error("Each node in lavalinks.json must include a numeric port");
      }
    }
    return normalized;
  } catch (error) {
    const hasEnv =
      Boolean(process.env.LAVALINK_HOST) &&
      Boolean(process.env.LAVALINK_PORT) &&
      Boolean(process.env.LAVALINK_PASSWORD);
    if (!hasEnv) {
      const message =
        error instanceof Error ? error.message : "Failed to load lavalinks.json";
      throw new Error(`Failed to load lavalinks.json (${message}). Create lavalinks.json with a nodes list.`);
    }
  }

  const host = process.env.LAVALINK_HOST;
  const port = Number(process.env.LAVALINK_PORT);
  const password = process.env.LAVALINK_PASSWORD;
  const secure = (process.env.LAVALINK_SECURE ?? "false").toLowerCase() === "true";
  if (!host || !password) {
    throw new Error("Missing Lavalink connection environment variables");
  }
  if (!Number.isFinite(port)) {
    throw new Error("LAVALINK_PORT must be a number");
  }
  return [{ host, port, password, secure }];
}
