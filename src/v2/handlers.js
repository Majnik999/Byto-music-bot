import { Events } from "discord.js";
import { registerCommands } from "./registerCommands.js";
import { v2EditError, v2ReplyError } from "./ui/containers.js";

export function attachHandlers({ client, manager, env, commandMap, commandData }) {
  // Handle voice state updates for Lavalink
  client.on("raw", (packet) => {
    try {
      manager.handleRawPacket(packet);
    } catch (error) {
      console.error("[Handler] Error handling raw packet:", error);
    }
  });

  client.once(Events.ClientReady, async (readyClient) => {
    console.log(`[MyMusic] ✓ Logged in as ${readyClient.user.tag}`);
    console.log(`[MyMusic] Bot ID: ${readyClient.user.id}`);
    console.log(`[MyMusic] Serving ${readyClient.guilds.cache.size} guild(s)`);
    
    try {
      manager.init(readyClient.user.id);
      console.log("[Lavalink] Manager initialized");
    } catch (error) {
      console.error("[Lavalink] Failed to initialize manager:", error);
    }

    try {
      const result = await registerCommands({
        token: env.discordToken,
        clientId: readyClient.user.id,
        guildId: env.guildId,
        commandData
      });
      if (result.scope === "guild") {
        console.log(`[Commands] ✓ Registered ${commandData.length} guild command(s) for ${result.guildId}`);
      } else {
        console.log(`[Commands] ✓ Registered ${commandData.length} global command(s)`);
      }
    } catch (error) {
      console.error("[Commands] ✗ Failed to register commands:", error);
      console.error("[Commands] Bot will not respond to slash commands until this is resolved");
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    if (!interaction.inGuild()) {
      return interaction.reply(v2ReplyError("This bot only works in servers.")).catch(() => {});
    }

    const command = commandMap.get(interaction.commandName);
    if (!command) {
      console.warn(`[Interaction] Unknown command: ${interaction.commandName}`);
      return;
    }

    console.log(`[Interaction] ${interaction.user.tag} used /${interaction.commandName} in ${interaction.guild.name}`);

    try {
      await command.execute(interaction, client, manager);
    } catch (error) {
      console.error(`[Interaction] Error executing /${interaction.commandName}:`, error);
      
      const errorMessage = error?.message?.includes("time") 
        ? "The command timed out. Please try again."
        : "Something went wrong executing this command.";
      
      try {
        if (interaction.deferred || interaction.replied) {
          await interaction.editReply(v2EditError(errorMessage));
        } else {
          await interaction.reply(v2ReplyError(errorMessage));
        }
      } catch (replyError) {
        console.error("[Interaction] Failed to send error message:", replyError);
      }
    }
  });

  // Handle disconnections
  client.on(Events.Error, (error) => {
    console.error("[Discord] Client error:", error);
  });

  client.on(Events.Warn, (warning) => {
    console.warn("[Discord] Warning:", warning);
  });

  client.on(Events.ShardError, (error) => {
    console.error("[Discord] Shard error:", error);
  });
}
