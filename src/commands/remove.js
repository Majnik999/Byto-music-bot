import { SlashCommandBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('remove')
    .setDescription('Remove a song from the queue')
    .addIntegerOption(option =>
      option.setName('position')
        .setDescription('Position of the song in queue (1, 2, 3...)')
        .setMinValue(1)
        .setRequired(true)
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

    const position = interaction.options.getInteger('position') - 1;

    if (position < 0 || position >= queue.tracks.data.length) {
      return interaction.reply({
        embeds: [{
          color: 0xff0000,
          description: `❌ Invalid position! Queue has ${queue.tracks.data.length} songs.`
        }],
        ephemeral: true
      });
    }

    const removed = queue.tracks.data[position];
    queue.node.remove(position);

    return interaction.reply({
      embeds: [{
        color: 0xff6600,
        description: `🗑️ Removed **${removed.title}** from the queue`
      }]
    });
  }
};
