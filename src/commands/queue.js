import { SlashCommandBuilder } from 'discord.js';
import { createQueueEmbed } from '../utils/components.js';

export default {
  data: new SlashCommandBuilder()
    .setName('queue')
    .setDescription('Show the current music queue')
    .addIntegerOption(option =>
      option.setName('page')
        .setDescription('Page number')
        .setMinValue(1)
        .setRequired(false)
    ),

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

    const page = (interaction.options.getInteger('page') || 1) - 1;
    const embed = createQueueEmbed(queue, page);

    return interaction.reply({
      embeds: [embed]
    });
  }
};
