import "dotenv/config";

const requiredEnv = ["DISCORD_TOKEN"];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    console.error(`[Config] Missing required environment variable: ${key}`);
    console.error("[Config] Please copy .env.example to .env and fill in your values");
    throw new Error(`Missing environment variable: ${key}`);
  }
}

// Validate token format
const tokenPattern = /^[\w-]{24}\.[\w-]{6}\.[\w-]{27,}$/;
if (!tokenPattern.test(process.env.DISCORD_TOKEN)) {
  console.warn("[Config] Warning: DISCORD_TOKEN format looks invalid. Discord tokens should be in format: xxx.xxx.xxx");
}

export const env = {
  discordToken: process.env.DISCORD_TOKEN,
  guildId: process.env.GUILD_ID?.trim() || null,
  searchPlatform: process.env.SEARCH_PLATFORM?.trim() || "ytsearch"
};

console.log("[Config] Environment loaded successfully");
console.log(`[Config] Search platform: ${env.searchPlatform}`);
if (env.guildId) {
  console.log(`[Config] Guild ID: ${env.guildId} (commands will register to this guild)`);
} else {
  console.log("[Config] No GUILD_ID set (commands will register globally)");
}
