import { SlashCommandBuilder } from 'discord.js';
import { lyricsExtractor } from '@discord-player/extractor';
import { createLyricsEmbed } from '../utils/components.js';

const lyricsClient = lyricsExtractor();

export default {
  data: new SlashCommandBuilder()
    .setName('lyrics')
    .setDescription('Get lyrics for the current song or search for lyrics')
    .addStringOption(option =>
      option.setName('song')
        .setDescription('Song name to search lyrics for (optional, uses current song if not provided)')
        .setRequired(false)
    ),

  async execute(interaction, client) {
    await interaction.deferReply();

    const queue = client.player.nodes.get(interaction.guildId);
    let searchQuery = interaction.options.getString('song');

    // If no song specified, use current playing song
    if (!searchQuery) {
      if (!queue || !queue.currentTrack) {
        return interaction.editReply({
          embeds: [{
            color: 0xff0000,
            description: '❌ Nothing is currently playing! Please provide a song name.'
          }]
        });
      }
      searchQuery = `${queue.currentTrack.author} ${queue.currentTrack.title}`;
    }

    try {
      const lyrics = await lyricsClient.search(searchQuery);

      if (!lyrics || !lyrics.lyrics) {
        return interaction.editReply({
          embeds: [{
            color: 0xff0000,
            description: `❌ No lyrics found for **${searchQuery}**`
          }]
        });
      }

      const embed = createLyricsEmbed(lyrics.title, lyrics.lyrics);

      return interaction.editReply({
        embeds: [embed]
      });

    } catch (error) {
      console.error('Lyrics error:', error);
      return interaction.editReply({
        embeds: [{
          color: 0xff0000,
          description: `❌ An error occurred while fetching lyrics: ${error.message}`
        }]
      });
    }
  }
};
