import { SlashCommandBuilder } from 'discord.js';
import { createNowPlayingEmbed, createMusicControls } from '../utils/components.js';

export default {
  data: new SlashCommandBuilder()
    .setName('nowplaying')
    .setDescription('Show the currently playing song'),

  async execute(interaction, client) {
    const queue = client.player.nodes.get(interaction.guildId);

    if (!queue || !queue.isPlaying()) {
      return interaction.reply({
        embeds: [{
          color: 0xff0000,
          description: '❌ Nothing is currently playing!'
        }],
        ephemeral: true
      });
    }

    const track = queue.currentTrack;
    const embed = createNowPlayingEmbed(track, queue);

    return interaction.reply({
      embeds: [embed],
      components: createMusicControls()
    });
  }
};
