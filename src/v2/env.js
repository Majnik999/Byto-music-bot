import "dotenv/config";

const requiredEnv = ["DISCORD_TOKEN"];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Missing environment variable: ${key}`);
  }
}

export const env = {
  discordToken: process.env.DISCORD_TOKEN,
  guildId: process.env.GUILD_ID ?? null,
  searchPlatform: process.env.SEARCH_PLATFORM ?? "ytsearch"
};
