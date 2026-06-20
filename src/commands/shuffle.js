import { SlashCommandBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('shuffle')
    .setDescription('Shuffle the current queue'),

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

    if (queue.tracks.data.length < 2) {
      return interaction.reply({
        embeds: [{
          color: 0xff9900,
          description: '⚠️ Need at least 2 songs in the queue to shuffle!'
        }],
        ephemeral: true
      });
    }

    queue.tracks.shuffle();

    return interaction.reply({
      embeds: [{
        color: 0x9900ff,
        description: `🔀 Shuffled **${queue.tracks.data.length}** songs in the queue!`
      }]
    });
  }
};
