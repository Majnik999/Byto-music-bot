export default {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`✅ Logged in as ${client.user.tag}`);
    console.log(`🎵 Music bot is ready in ${client.guilds.cache.size} servers!`);
    client.user.setActivity('🎵 /play', { type: 'LISTENING' });
  }
};
