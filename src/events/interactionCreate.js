export default {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);

      if (!command) {
        console.error(`Command ${interaction.commandName} not found.`);
        return;
      }

      try {
        await command.execute(interaction, client);
      } catch (error) {
        console.error(`Error executing ${interaction.commandName}:`, error);
        const errorMessage = {
          embeds: [{
            color: 0xff0000,
            description: '❌ There was an error executing this command!'
          }],
          ephemeral: true
        };

        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(errorMessage);
        } else {
          await interaction.reply(errorMessage);
        }
      }
    } else if (interaction.isButton()) {
      // Handle button interactions for music controls
      await handleButtonInteraction(interaction, client);
    }
  }
};

async function handleButtonInteraction(interaction, client) {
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

  try {
    switch (interaction.customId) {
      case 'pause':
        queue.node.setPaused(true);
        await interaction.reply({
          embeds: [{ color: 0xff9900, description: '⏸️ Paused' }],
          ephemeral: true
        });
        break;

      case 'resume':
        queue.node.setPaused(false);
        await interaction.reply({
          embeds: [{ color: 0x00ff00, description: '▶️ Resumed' }],
          ephemeral: true
        });
        break;

      case 'skip':
        queue.node.skip();
        await interaction.reply({
          embeds: [{ color: 0x0099ff, description: '⏭️ Skipped' }],
          ephemeral: true
        });
        break;

      case 'stop':
        queue.delete();
        await interaction.reply({
          embeds: [{ color: 0xff0000, description: '⏹️ Stopped and cleared queue' }],
          ephemeral: true
        });
        break;

      case 'shuffle':
        queue.tracks.shuffle();
        await interaction.reply({
          embeds: [{ color: 0x9900ff, description: '🔀 Queue shuffled' }],
          ephemeral: true
        });
        break;

      case 'loop':
        const modes = ['off', 'track', 'queue'];
        const currentMode = queue.repeatMode;
        const nextMode = (currentMode + 1) % 3;
        queue.setRepeatMode(nextMode);
        const modeEmoji = { 0: '➡️', 1: '🔂', 2: '🔁' };
        await interaction.reply({
          embeds: [{
            color: 0x00ffff,
            description: `${modeEmoji[nextMode]} Loop mode: ${modes[nextMode]}`
          }],
          ephemeral: true
        });
        break;
    }
  } catch (error) {
    console.error('Button interaction error:', error);
    await interaction.reply({
      embeds: [{
        color: 0xff0000,
        description: '❌ An error occurred!'
      }],
      ephemeral: true
    });
  }
}
