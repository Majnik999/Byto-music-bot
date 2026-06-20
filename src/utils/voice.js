export async function getVoiceContext(interaction) {
  const member =
    interaction.member?.voice?.channelId
      ? interaction.member
      : await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
      
  const voiceChannelId = member?.voice?.channelId ?? null;
  if (!voiceChannelId) {
    return { voiceChannelId: null, error: "Join a voice channel first." };
  }

  const botMember = await interaction.guild.members.fetchMe().catch(() => null);
  const botVoiceChannelId = botMember?.voice?.channelId ?? null;
  if (botVoiceChannelId && botVoiceChannelId !== voiceChannelId) {
    return { voiceChannelId: null, error: "You must be in the same voice channel as me." };
  }

  return { voiceChannelId, error: null };
}
