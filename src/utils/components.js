import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load emojis from emojis.json
const emojis = JSON.parse(readFileSync(join(__dirname, '..', '..', 'emojis.json'), 'utf-8'));

/**
 * Create music control buttons using Components v2 (containers)
 */
export function createMusicControls() {
  const row1 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('pause')
        .setLabel('Pause')
        .setEmoji(emojis.music.pause)
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('resume')
        .setLabel('Resume')
        .setEmoji(emojis.music.resume)
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('skip')
        .setLabel('Skip')
        .setEmoji(emojis.music.skip)
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId('stop')
        .setLabel('Stop')
        .setEmoji(emojis.music.stop)
        .setStyle(ButtonStyle.Danger),
    );

  const row2 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('shuffle')
        .setLabel('Shuffle')
        .setEmoji(emojis.music.shuffle)
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('loop')
        .setLabel('Loop')
        .setEmoji(emojis.music.loop)
        .setStyle(ButtonStyle.Secondary),
    );

  return [row1, row2];
}

/**
 * Create a queue embed with pagination
 */
export function createQueueEmbed(queue, page = 0, itemsPerPage = 10) {
  const tracks = queue.tracks.data;
  const totalPages = Math.ceil(tracks.length / itemsPerPage);
  const start = page * itemsPerPage;
  const end = start + itemsPerPage;
  const currentTracks = tracks.slice(start, end);

  let description = '';
  
  if (queue.currentTrack) {
    description += `**Now Playing:**\n`;
    description += `${emojis.music.nowPlaying} [${queue.currentTrack.title}](${queue.currentTrack.url})\n`;
    description += `Duration: ${queue.currentTrack.duration} | Requested by: ${queue.currentTrack.requestedBy}\n\n`;
  }

  if (currentTracks.length > 0) {
    description += `**Queue (${tracks.length} songs):**\n`;
    currentTracks.forEach((track, idx) => {
      const position = start + idx + 1;
      description += `\`${position}.\` [${track.title}](${track.url}) - ${track.duration}\n`;
    });
  } else {
    description += '\n*Queue is empty*';
  }

  return {
    color: 0x0099ff,
    title: `${emojis.music.queue} Music Queue`,
    description,
    footer: {
      text: `Page ${page + 1}/${Math.max(1, totalPages)} | Total Duration: ${queue.durationFormatted || 'Unknown'}`
    },
    timestamp: new Date()
  };
}

/**
 * Create a now playing embed with controls
 */
export function createNowPlayingEmbed(track, queue) {
  const progress = queue.node.getTimestamp();
  const progressBar = createProgressBar(progress.current.value, progress.total.value);
  
  const loopMode = ['Off', 'Track', 'Queue'][queue.repeatMode];
  const volume = queue.node.volume;

  return {
    color: 0x00ff00,
    title: `${emojis.music.nowPlaying} Now Playing`,
    description: `**[${track.title}](${track.url})**`,
    fields: [
      { name: 'Duration', value: track.duration, inline: true },
      { name: 'Requested by', value: track.requestedBy.toString(), inline: true },
      { name: 'Author', value: track.author, inline: true },
      { name: 'Progress', value: `${progress.current.label} / ${progress.total.label}\n${progressBar}`, inline: false },
      { name: `${emojis.music.volume} Volume`, value: `${volume}%`, inline: true },
      { name: `${emojis.music.loop} Loop`, value: loopMode, inline: true },
      { name: `${emojis.music.queue} Queue`, value: `${queue.tracks.data.length} songs`, inline: true }
    ],
    thumbnail: { url: track.thumbnail },
    timestamp: new Date()
  };
}

/**
 * Create a progress bar
 */
function createProgressBar(current, total, length = 20) {
  const percentage = current / total;
  const filled = Math.round(length * percentage);
  const empty = length - filled;
  
  const bar = emojis.progress.filled.repeat(filled) + emojis.progress.empty.repeat(empty);
  return `${bar} ${Math.round(percentage * 100)}%`;
}

/**
 * Create a lyrics embed with pagination
 */
export function createLyricsEmbed(title, lyrics, page = 0, maxLength = 2000) {
  const pages = [];
  let currentPage = '';
  
  const lines = lyrics.split('\n');
  
  for (const line of lines) {
    if ((currentPage + line + '\n').length > maxLength) {
      pages.push(currentPage);
      currentPage = line + '\n';
    } else {
      currentPage += line + '\n';
    }
  }
  
  if (currentPage) {
    pages.push(currentPage);
  }

  const totalPages = pages.length;
  const currentPageContent = pages[page] || 'No lyrics found';

  return {
    color: 0xff00ff,
    title: `${emojis.actions.lyrics} Lyrics: ${title}`,
    description: currentPageContent,
    footer: {
      text: totalPages > 1 ? `Page ${page + 1}/${totalPages}` : 'Lyrics'
    },
    timestamp: new Date()
  };
}
