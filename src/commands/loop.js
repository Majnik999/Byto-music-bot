import { SlashCommandBuilder } from 'discord.js';
import { QueueRepeatMode } from 'discord-player';

export default {
  data: new SlashCommandBuilder()
    .setName('loop')
    .setDescription('Set loop mode for the queue')
    .addStringOption(option =>
      option.setName('mode')
        .setDescription('Loop mode')
        .setRequired(true)
        .addChoices(
          { name: 'Off', value: 'off' },
          { name: 'Track', value: 'track' },
          { name: 'Queue', value: 'queue' }
        )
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

    const mode = interaction.options.getString('mode');
    const modeMap = {
      'off': QueueRepeatMode.OFF,
      'track': QueueRepeatMode.TRACK,
      'queue': QueueRepeatMode.QUEUE
    };

    const emoji = {
      'off': '➡️',
      'track': '🔂',
      'queue': '🔁'
    };

    queue.setRepeatMode(modeMap[mode]);

    return interaction.reply({
      embeds: [{
        color: 0x00ffff,
        description: `${emoji[mode]} Loop mode set to **${mode}**`
      }]
    });
  }
};
