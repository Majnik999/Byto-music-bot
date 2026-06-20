import { env } from "./env.js";
import { createClient } from "./client.js";
import { buildCommandRegistry } from "./commands.js";
import { setupLavalink } from "../utils/lavalink.js";
import { attachHandlers } from "./handlers.js";

export async function start() {
  try {
    console.log("[MyMusic] Starting bot...");
    
    const client = createClient();
    const manager = setupLavalink(client);
    const { commandData, commandMap } = buildCommandRegistry();

    attachHandlers({ client, manager, env, commandMap, commandData });

    // Graceful shutdown handlers
    process.on("SIGINT", () => gracefulShutdown(client, manager, "SIGINT"));
    process.on("SIGTERM", () => gracefulShutdown(client, manager, "SIGTERM"));
    process.on("uncaughtException", (error) => {
      console.error("[MyMusic] Uncaught Exception:", error);
      gracefulShutdown(client, manager, "uncaughtException");
    });
    process.on("unhandledRejection", (reason, promise) => {
      console.error("[MyMusic] Unhandled Rejection at:", promise, "reason:", reason);
    });

    await client.login(env.discordToken);
    console.log("[MyMusic] Bot started successfully");
  } catch (error) {
    console.error("[MyMusic] Failed to start bot:", error);
    process.exit(1);
  }
}

async function gracefulShutdown(client, manager, signal) {
  console.log(`\n[MyMusic] Received ${signal}, shutting down gracefully...`);
  
  try {
    // Destroy all players
    const players = Array.from(manager.players.values());
    console.log(`[MyMusic] Destroying ${players.length} active player(s)...`);
    await Promise.all(players.map(player => player.destroy().catch(() => {})));
    
    // Disconnect from Discord
    console.log("[MyMusic] Disconnecting from Discord...");
    await client.destroy();
    
    console.log("[MyMusic] Shutdown complete");
    process.exit(0);
  } catch (error) {
    console.error("[MyMusic] Error during shutdown:", error);
    process.exit(1);
  }
}
