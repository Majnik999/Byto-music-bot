import { SlashCommandBuilder } from "discord.js";
import { getVoiceContext } from "../utils/voice.js";
import { textChannelByGuildId } from "../utils/store.js";
import { getEmoji } from "../utils/emoji.js";
import { v2ReplyError, v2PublicMessage } from "../v2/ui/containers.js";

const DEFAULT_SEARCH_PLATFORM = process.env.SEARCH_PLATFORM ?? "ytsearch";

function looksLikeSpotifyUrl(q) {
  if (!q || typeof q !== "string") return false;
  return q.includes("open.spotify.com") || q.startsWith("spotify:");
}

function extractSpotifyId(q) {
  if (!q || typeof q !== "string") return null;
  let m = q.match(/open\.spotify\.com\/track\/([A-Za-z0-9]+)/);
  if (m) return m[1];
  m = q.match(/^spotify:track:([A-Za-z0-9]+)/);
  if (m) return m[1];
  return null;
}

async function fetchSpotifyMetadata(urlOrId) {
  try {
    let spotifyUrl = urlOrId;
    const id = extractSpotifyId(urlOrId);
    if (id && !/^https?:\/\//i.test(urlOrId)) spotifyUrl = `https://open.spotify.com/track/${id}`;

    const oembed = `https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`;
    const res = await fetch(oembed, { headers: { "User-Agent": "MyMusic/2.0 (+https://example.com)" } });
    if (!res || !res.ok) return null;
    const json = await res.json().catch(() => null);
    if (!json) return null;
    const title = json.title ? String(json.title).trim() : null;
    const author = json.author_name ? String(json.author_name).trim() : null;
    return { title, artist: author };
  } catch (e) {
    return null;
  }
}

async function safeSearch(manager, originalQuery) {
  const perSearchTimeout = 8000;
  const platforms = [DEFAULT_SEARCH_PLATFORM, "ytmsearch", "ytsearch", "scsearch", "spsearch"];

  const candidates = [];

  if (looksLikeSpotifyUrl(originalQuery)) {
    const meta = await fetchSpotifyMetadata(originalQuery).catch(() => null);
    if (meta && meta.title) {
      candidates.push(`${meta.title}${meta.artist ? ' ' + meta.artist : ''}`);
      console.log(`[Play] Spotify meta: title='${meta.title}' artist='${meta.artist}'`);
    }
    const id = extractSpotifyId(originalQuery);
    if (id) candidates.push(id);
    candidates.push(originalQuery);
  } else if (/^[a-z]+:/i.test(originalQuery)) {
    candidates.push(originalQuery);
    candidates.push(originalQuery.replace(/^[a-z]+:/i, ""));
  } else {
    candidates.push(originalQuery);
  }

  // Deduplicate
  const uniq = [...new Set(candidates)];

  for (const candidate of uniq) {
    for (const platform of platforms) {
      let searchQuery = candidate;
      if (!/^[a-z]+:/i.test(candidate)) {
        searchQuery = `${platform}:${candidate}`;
      }
      console.log(`[Play] Trying search: ${searchQuery}`);
      try {
        const result = await Promise.race([
          manager.search(searchQuery),
          new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), perSearchTimeout))
        ]);
        if (!result) {
          console.log(`[Play] No result for ${searchQuery}`);
          continue;
        }
        const bad = ["empty", "NO_MATCHES", "error", "LOAD_FAILED"];
        if (result.loadType && !bad.includes(result.loadType)) {
          console.log(`[Play] Found via ${searchQuery} (loadType=${result.loadType})`);
          return result;
        }
        if (result.tracks && result.tracks.length > 0) {
          console.log(`[Play] Found tracks via ${searchQuery} (loadType=${result.loadType})`);
          return result;
        }
        console.log(`[Play] ${searchQuery} returned ${result.loadType}`);
      } catch (err) {
        console.log(`[Play] search failed ${searchQuery}: ${err?.message || err}`);
        continue;
      }
    }
  }

  // Final fallback: try raw originalQuery once with longer timeout
  try {
    const result = await Promise.race([
      manager.search(originalQuery),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), perSearchTimeout * 2))
    ]);
    return result;
  } catch (err) {
    console.log(`[Play] Final fallback failed: ${err?.message || err}`);
    return null;
  }
}

export default {
  data: new SlashCommandBuilder()
    .setName("play")
    .setDescription("Play a song or playlist")
    .addStringOption((o) =>
      o.setName("query").setDescription("Song name or URL").setRequired(true)
    ),
  async execute(interaction, client, manager) {
    await interaction.deferReply();

    const rawQuery = interaction.options.getString("query", true);
    console.log(`[Play] Query: ${rawQuery}`);

    const { voiceChannelId, error: voiceError } = await getVoiceContext(interaction);
    if (voiceError) return interaction.editReply(v2ReplyError(voiceError));

    let player = manager.get(interaction.guildId);
    if (!player) {
      console.log(`[Play] Creating new player for guild ${interaction.guildId}`);
      player = manager.create({
        guildId: interaction.guildId,
        voiceChannelId,
        textChannelId: interaction.channelId,
        selfDeaf: true
      });
    }

    textChannelByGuildId.set(interaction.guildId, interaction.channelId);

    try {
      if (player.state !== "CONNECTED") {
        console.log(`[Play] Connecting to voice channel`);
        await player.connect();
      }
    } catch (error) {
      console.error(`[Play] Failed to connect:`, error);
      return interaction.editReply(v2ReplyError("Failed to connect to voice channel."));
    }

    console.log(`[Play] Searching...`);
    let result = await safeSearch(manager, rawQuery);
    if (!result) {
      return interaction.editReply(v2ReplyError("Search timed out or failed. Try a different query or check Lavalink nodes."));
    }

    console.log(`[Play] Result: loadType=${result.loadType}, tracks=${result.tracks?.length ?? 0}`);

    if (result.loadType === "empty" || result.loadType === "NO_MATCHES") {
      return interaction.editReply(v2ReplyError("No matches found."));
    }

    if (result.loadType === "error" || result.loadType === "LOAD_FAILED") {
      const errorMsg = result.exception?.message || "Failed to load";
      console.error(`[Play] Load error:`, errorMsg);
      return interaction.editReply(v2ReplyError(`Failed to load: ${errorMsg}`));
    }

    if (result.loadType === "playlist" || result.loadType === "PLAYLIST_LOADED") {
      if (!result.tracks || result.tracks.length === 0) {
        return interaction.editReply(v2ReplyError("Playlist is empty."));
      }

      player.queue.add(result.tracks);
      console.log(`[Play] Added ${result.tracks.length} tracks from playlist`);

      if (!player.playing && !player.paused) {
        try {
          await player.play();
          console.log(`[Play] ✓ Playback started`);
        } catch (playError) {
          console.error(`[Play] Failed to start playback:`, playError);
        }
      }

      return interaction.editReply(
        v2PublicMessage(
          `${getEmoji("success")} Added playlist: **${result.playlist?.name ?? "Unknown"}** (${result.tracks.length} tracks)`
        )
      );
    }

    const track = result.tracks?.[0];
    if (!track) return interaction.editReply(v2ReplyError("No tracks found."));

    console.log(`[Play] Track: ${track.info.title} by ${track.info.author}`);
    console.log(`[Play] URI: ${track.info.uri}`);

    player.queue.add(track);
    console.log(`[Play] Queue size: ${player.queue.size}`);

    if (!player.playing && !player.paused) {
      console.log(`[Play] Starting playback...`);
      try {
        await player.play();
        console.log(`[Play] ✓ Playback started`);
      } catch (playError) {
        console.error(`[Play] Failed to start playback:`, playError);
        return interaction.editReply(
          v2ReplyError(`Added to queue but failed to start playback: ${playError.message || "Unknown error"}`)
        );
      }
    } else {
      console.log(`[Play] Already playing, added to queue`);
    }

    return interaction.editReply(v2PublicMessage(`${getEmoji("play")} Added: **${track.info.title}** by ${track.info.author}`));
  }
};
