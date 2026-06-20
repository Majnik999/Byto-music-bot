import { SlashCommandBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Clear the entire queue'),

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

    if (queue.tracks.data.length === 0) {
      return interaction.reply({
        embeds: [{
          color: 0xff9900,
          description: '⚠️ The queue is already empty!'
        }],
        ephemeral: true
      });
    }

    const count = queue.tracks.data.length;
    queue.tracks.clear();

    return interaction.reply({
      embeds: [{
        color: 0xff0000,
        description: `🗑️ Cleared **${count}** songs from the queue!`
      }]
    });
  }
};
