export async function getVoiceContext(interaction) {
  try {
    const member =
      interaction.member?.voice?.channelId
        ? interaction.member
        : await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
        
    const voiceChannelId = member?.voice?.channelId ?? null;
    if (!voiceChannelId) {
      return { voiceChannelId: null, error: "You must be in a voice channel to use this command." };
    }

    const botMember = await interaction.guild.members.fetchMe().catch(() => null);
    if (!botMember) {
      return { voiceChannelId: null, error: "Failed to fetch bot member. Please try again." };
    }
    
    const botVoiceChannelId = botMember?.voice?.channelId ?? null;
    if (botVoiceChannelId && botVoiceChannelId !== voiceChannelId) {
      return { voiceChannelId: null, error: "You must be in the same voice channel as the bot." };
    }

    // Check if bot has permissions to join and speak
    const voiceChannel = await interaction.guild.channels.fetch(voiceChannelId).catch(() => null);
    if (!voiceChannel) {
      return { voiceChannelId: null, error: "Failed to access voice channel." };
    }

    const permissions = voiceChannel.permissionsFor(botMember);
    if (!permissions.has("ViewChannel")) {
      return { voiceChannelId: null, error: "I don't have permission to view that voice channel." };
    }
    if (!permissions.has("Connect")) {
      return { voiceChannelId: null, error: "I don't have permission to connect to that voice channel." };
    }
    if (!permissions.has("Speak")) {
      return { voiceChannelId: null, error: "I don't have permission to speak in that voice channel." };
    }

    return { voiceChannelId, error: null };
  } catch (error) {
    console.error("[Voice] Error getting voice context:", error);
    return { voiceChannelId: null, error: "An error occurred while checking voice permissions." };
  }
}
