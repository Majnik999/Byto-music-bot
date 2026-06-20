import { EmbedBuilder } from "discord.js";
import { getEmoji } from "../../utils/emoji.js";
import { formatDuration } from "../../utils/lavalink.js";
import { fetchSyncedLyrics, findActiveLyricIndex } from "./lyrics.js";
import { getTrackThumbnailUrl } from "./artwork.js";
import { v2EditError, v2EditSuccess, v2ChannelEmbedMessage } from "./containers.js";

const overlays = new Map();

export function isLyricsEnabled(guildId) {
  return overlays.has(guildId);
}

export async function toggleLyricsOverlay({ interaction, client, manager }) {
  const guildId = interaction.guildId;
  if (!guildId) return;

  if (overlays.has(guildId)) {
    await disableLyricsOverlay({ guildId, client });
    await interaction.editReply(v2EditSuccess("Lyrics disabled."));
    return;
  }

  const player = manager.get(guildId);
  const track = player?.current;
  if (!player || !track) {
    await interaction.editReply(v2EditError("Nothing is playing."));
    return;
  }

  const channel = interaction.channel;
  if (!channel || !channel.isTextBased()) {
    await interaction.editReply(v2EditError("This command must be used in a text channel."));
    return;
  }

  const lines = await fetchSyncedLyrics({
    title: cleanTitle(track.info.title),
    artist: cleanArtist(track.info.author),
    durationMs: track.info.length
  });

  if (!lines) {
    await interaction.editReply(v2EditError("No synced lyrics found for this track."));
    return;
  }

  const embed = buildLyricsEmbed({ track, player, lines, positionMs: player.position });
  const msg = await channel.send(v2ChannelEmbedMessage(embed));

  const state = {
    guildId,
    channelId: channel.id,
    messageId: msg.id,
    trackUri: track.info.uri,
    lines,
    interval: null
  };

  overlays.set(guildId, state);

  state.interval = setInterval(() => tick({ guildId, client, manager }), 2000);

  await interaction.editReply(v2EditSuccess("Lyrics enabled."));
}

export async function onTrackStartUpdateLyrics({ client, manager, player, track }) {
  const state = overlays.get(player.guildId);
  if (!state) return;

  try {
    const lines = await fetchSyncedLyrics({
      title: cleanTitle(track.info.title),
      artist: cleanArtist(track.info.author),
      durationMs: track.info.length
    });
    
    if (!lines) {
      console.log(`[Lyrics] No synced lyrics found for ${track.info.title}, disabling overlay`);
      await disableLyricsOverlay({ guildId: player.guildId, client });
      return;
    }

    state.trackUri = track.info.uri;
    state.lines = lines;
    await tick({ guildId: player.guildId, client, manager, force: true });
  } catch (error) {
    console.error("[Lyrics] Error updating lyrics:", error);
    await disableLyricsOverlay({ guildId: player.guildId, client });
  }
}

export async function disableLyricsOverlay({ guildId, client }) {
  const state = overlays.get(guildId);
  if (!state) return;

  overlays.delete(guildId);
  
  if (state.interval) {
    clearInterval(state.interval);
    state.interval = null;
  }

  try {
    const channel = await client.channels.fetch(state.channelId).catch(() => null);
    if (!channel || !channel.isTextBased()) return;
    
    const msg = await channel.messages.fetch(state.messageId).catch(() => null);
    if (msg && msg.deletable) {
      await msg.delete().catch(() => {});
    }
  } catch (error) {
    console.error("[Lyrics] Error cleaning up overlay message:", error);
  }
}

async function tick({ guildId, client, manager, force = false }) {
  const state = overlays.get(guildId);
  if (!state) return;

  try {
    const player = manager.get(guildId);
    const track = player?.current;
    
    if (!player || !track) {
      await disableLyricsOverlay({ guildId, client });
      return;
    }

    if (!force && state.trackUri && track.info.uri !== state.trackUri) return;

    const channel = await client.channels.fetch(state.channelId).catch(() => null);
    if (!channel || !channel.isTextBased()) {
      await disableLyricsOverlay({ guildId, client });
      return;
    }
    
    const msg = await channel.messages.fetch(state.messageId).catch(() => null);
    if (!msg) {
      await disableLyricsOverlay({ guildId, client });
      return;
    }

    const embed = buildLyricsEmbed({
      track,
      player,
      lines: state.lines,
      positionMs: player.position
    });

    await msg.edit(v2ChannelEmbedMessage(embed)).catch((error) => {
      console.error("[Lyrics] Error updating lyrics message:", error);
    });
  } catch (error) {
    console.error("[Lyrics] Error in tick:", error);
  }
}

function buildLyricsEmbed({ track, player, lines, positionMs }) {
  const idx = findActiveLyricIndex(lines, positionMs);
  const window = 4;
  const start = Math.max(0, idx - window);
  const end = Math.min(lines.length, idx + window + 1);

  const view = [];
  for (let i = start; i < end; i++) {
    const text = lines[i].text;
    view.push(i === idx ? `**${text}**` : text);
  }

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle(`${getEmoji("music")} Lyrics`)
    .setDescription(view.join("\n") || "…")
    .setFooter({
      text: `${track.info.title} • ${formatDuration(player.position)} / ${formatDuration(track.info.length)}`
    });

  const thumb = getTrackThumbnailUrl(track);
  if (thumb) embed.setThumbnail(thumb);
  return embed;
}

function cleanTitle(title) {
  if (!title) return "";
  return String(title).replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
}

function cleanArtist(artist) {
  if (!artist) return "";
  return String(artist).replace(/\s+/g, " ").trim();
}
