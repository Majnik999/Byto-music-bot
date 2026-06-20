import { EmbedBuilder } from "discord.js";
import { getEmoji } from "../../utils/emoji.js";
import { formatDuration } from "../../utils/lavalink.js";
import { getTrackThumbnailUrl } from "./artwork.js";

export function createNowPlayingEmbed({ track, player }) {
  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle(`${getEmoji("music")} Now playing`)
    .setDescription(`[${track.info.title}](${track.info.uri})`)
    .addFields(
      { name: "Author", value: track.info.author || "Unknown", inline: true },
      { name: "Duration", value: formatDuration(track.info.length), inline: true }
    );

  if (player) {
    embed.addFields({
      name: "Position",
      value: `${formatDuration(player.position)} / ${formatDuration(track.info.length)}`,
      inline: true
    });
  }

  const thumbnail = getTrackThumbnailUrl(track);
  if (thumbnail) embed.setThumbnail(thumbnail);

  return embed;
}

export function createQueueEmbed({ player }) {
  const current = player.current;
  const upcoming = player.queue.tracks.slice(0, 10);

  const lines = [];
  if (current) lines.push(`Now: ${current.info.title}`);

  if (upcoming.length) {
    for (let i = 0; i < upcoming.length; i++) {
      lines.push(`${i + 1}. ${upcoming[i].info.title}`);
    }
  } else {
    lines.push("No upcoming tracks.");
  }

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle(`${getEmoji("queue")} Queue`)
    .setDescription(lines.join("\n"))
    .setFooter({ text: `Loop: ${player.loop} • Volume: ${player.volume}%` });

  if (current) {
    const thumbnail = getTrackThumbnailUrl(current);
    if (thumbnail) embed.setThumbnail(thumbnail);
  }

  return embed;
}

export function createTrackErrorEmbed({ track, message }) {
  const title = track?.info?.title ? `Track error: ${track.info.title}` : "Track error";
  const description = message ? String(message).slice(0, 2000) : "Unknown error";
  const embed = new EmbedBuilder()
    .setColor(0xed4245)
    .setTitle(`${getEmoji("error")} ${title}`)
    .setDescription(description);

  const thumbnail = getTrackThumbnailUrl(track);
  if (thumbnail) embed.setThumbnail(thumbnail);
  return embed;
}
