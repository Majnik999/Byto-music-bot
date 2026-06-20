import { SlashCommandBuilder } from 'discord.js';
import { useMainPlayer } from 'discord-player';
import { createMusicControls } from '../utils/components.js';
import { isUrl } from '../utils/musicSearch.js';

export default {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a song or add it to the queue')
    .addStringOption(option =>
      option.setName('query')
        .setDescription('Song name, URL, or playlist URL')
        .setRequired(true)
    ),

  async execute(interaction, client) {
    const player = useMainPlayer();
    const query = interaction.options.getString('query');
    const member = interaction.member;

    if (!member.voice.channelId) {
      return interaction.reply({
        embeds: [{
          color: 0xff0000,
          description: '❌ You need to be in a voice channel to play music!'
        }],
        ephemeral: true
      });
    }

    await interaction.deferReply();

    try {
      const searchResult = await player.search(query, {
        requestedBy: interaction.user,
        searchEngine: isUrl(query) ? undefined : 'youtube'
      });

      if (!searchResult || !searchResult.tracks.length) {
        return interaction.editReply({
          embeds: [{
            color: 0xff0000,
            description: '❌ No results found!'
          }]
        });
      }

      const queue = await player.nodes.create(interaction.guild, {
        metadata: {
          channel: interaction.channel,
          client: interaction.guild.members.me,
          requestedBy: interaction.user
        },
        selfDeaf: true,
        volume: 50,
        leaveOnEmpty: true,
        leaveOnEmptyCooldown: 300000,
        leaveOnEnd: false,
        leaveOnEndCooldown: 300000
      });

      try {
        if (!queue.connection) {
          await queue.connect(member.voice.channel);
        }
      } catch {
        queue.delete();
        return interaction.editReply({
          embeds: [{
            color: 0xff0000,
            description: '❌ Could not join your voice channel!'
          }]
        });
      }

      // Handle playlists vs single tracks
      if (searchResult.playlist) {
        queue.addTrack(searchResult.tracks);
        await interaction.editReply({
          embeds: [{
            color: 0x00ff00,
            title: '📋 Playlist Added',
            description: `**${searchResult.playlist.title}**`,
            fields: [
              { name: 'Tracks', value: `${searchResult.tracks.length}`, inline: true },
              { name: 'Duration', value: searchResult.playlist.durationFormatted || 'Unknown', inline: true }
            ],
            thumbnail: { url: searchResult.playlist.thumbnail }
          }],
          components: createMusicControls()
        });
      } else {
        queue.addTrack(searchResult.tracks[0]);
        await interaction.editReply({
          embeds: [{
            color: 0x00ff00,
            title: queue.isPlaying() ? '➕ Added to Queue' : '🎵 Now Playing',
            description: `**[${searchResult.tracks[0].title}](${searchResult.tracks[0].url})**`,
            fields: [
              { name: 'Duration', value: searchResult.tracks[0].duration, inline: true },
              { name: 'Requested by', value: interaction.user.toString(), inline: true }
            ],
            thumbnail: { url: searchResult.tracks[0].thumbnail }
          }],
          components: createMusicControls()
        });
      }

      if (!queue.isPlaying()) {
        await queue.node.play();
      }

    } catch (error) {
      console.error('Play command error:', error);
      return interaction.editReply({
        embeds: [{
          color: 0xff0000,
          description: `❌ An error occurred: ${error.message}`
        }]
      });
    }
  }
};
