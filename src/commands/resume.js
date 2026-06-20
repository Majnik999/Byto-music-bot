import { SlashCommandBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('resume')
    .setDescription('Resume the paused song'),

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

    const member = interaction.member;
    if (!member.voice.channelId) {
      return interaction.reply({
        embeds: [{
          color: 0xff0000,
          description: '❌ You need to be in a voice channel!'
        }],
        ephemeral: true
      });
    }

    if (queue.channel.id !== member.voice.channelId) {
      return interaction.reply({
        embeds: [{
          color: 0xff0000,
          description: '❌ You need to be in the same voice channel as me!'
        }],
        ephemeral: true
      });
    }

    if (!queue.node.isPaused()) {
      return interaction.reply({
        embeds: [{
          color: 0xff9900,
          description: '⚠️ The player is not paused!'
        }],
        ephemeral: true
      });
    }

    queue.node.setPaused(false);

    return interaction.reply({
      embeds: [{
        color: 0x00ff00,
        description: '▶️ Resumed the music!'
      }]
    });
  }
};
