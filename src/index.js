import { Client, GatewayIntentBits, Collection } from 'discord.js';
import { Player } from 'discord-player';
import { YoutubeiExtractor } from 'discord-player-youtubei';
import { readdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages
  ]
});

// Initialize discord-player
const player = new Player(client, {
  ytdlOptions: {
    quality: 'highestaudio',
    highWaterMark: 1 << 25
  }
});

// Register the Youtubei extractor for better YouTube support
await player.extractors.register(YoutubeiExtractor, {});

// Load default extractors
await player.extractors.loadDefault((ext) => ext !== 'YouTubeExtractor');

client.player = player;
client.commands = new Collection();

// Load commands
const commandsPath = join(__dirname, 'commands');
const commandFiles = readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const filePath = join(commandsPath, file);
  const command = await import(`file://${filePath}`);
  if ('data' in command.default && 'execute' in command.default) {
    client.commands.set(command.default.data.name, command.default);
    console.log(`✅ Loaded command: ${command.default.data.name}`);
  }
}

// Load events
const eventsPath = join(__dirname, 'events');
const eventFiles = readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
  const filePath = join(eventsPath, file);
  const event = await import(`file://${filePath}`);
  if (event.default.once) {
    client.once(event.default.name, (...args) => event.default.execute(...args, client));
  } else {
    client.on(event.default.name, (...args) => event.default.execute(...args, client));
  }
  console.log(`✅ Loaded event: ${event.default.name}`);
}

// Player events
player.events.on('playerStart', (queue, track) => {
  queue.metadata.channel.send({
    embeds: [{
      color: 0x00ff00,
      title: '🎵 Now Playing',
      description: `**[${track.title}](${track.url})**`,
      fields: [
        { name: 'Duration', value: track.duration, inline: true },
        { name: 'Requested by', value: track.requestedBy.toString(), inline: true }
      ],
      thumbnail: { url: track.thumbnail }
    }]
  });
});

player.events.on('audioTrackAdd', (queue, track) => {
  queue.metadata.channel.send({
    embeds: [{
      color: 0x0099ff,
      title: '➕ Added to Queue',
      description: `**[${track.title}](${track.url})**`,
      fields: [
        { name: 'Duration', value: track.duration, inline: true },
        { name: 'Position', value: `${queue.tracks.data.length}`, inline: true }
      ],
      thumbnail: { url: track.thumbnail }
    }]
  });
});

player.events.on('emptyQueue', (queue) => {
  queue.metadata.channel.send({
    embeds: [{
      color: 0xff9900,
      description: '✅ Queue finished! No more songs to play.'
    }]
  });
});

player.events.on('emptyChannel', (queue) => {
  queue.metadata.channel.send({
    embeds: [{
      color: 0xff0000,
      description: '❌ I left the voice channel because everyone left.'
    }]
  });
});

player.events.on('playerError', (queue, error) => {
  console.error('Player error:', error);
  queue.metadata.channel.send({
    embeds: [{
      color: 0xff0000,
      description: `❌ An error occurred while playing: ${error.message}`
    }]
  });
});

// Login
client.login(process.env.DISCORD_TOKEN);
