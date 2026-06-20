import { Events } from "discord.js";
import { registerCommands } from "./registerCommands.js";
import { v2EditError, v2ReplyError } from "./ui/containers.js";

export function attachHandlers({ client, manager, env, commandMap, commandData }) {
  client.on("raw", (packet) => manager.handleRawPacket(packet));

  client.once(Events.ClientReady, async (readyClient) => {
    console.log(`MyMusic logged in as ${readyClient.user.tag}`);
    manager.init(readyClient.user.id);

    try {
      const result = await registerCommands({
        token: env.discordToken,
        clientId: readyClient.user.id,
        guildId: env.guildId,
        commandData
      });
      if (result.scope === "guild") {
        console.log(`[Commands] Registered guild commands for ${result.guildId}`);
      } else {
        console.log("[Commands] Registered global commands");
      }
    } catch (error) {
      console.error("[Commands] Failed to register commands:", error);
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    if (!interaction.inGuild()) return;

    const command = commandMap.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction, client, manager);
    } catch (error) {
      console.error("[Interaction] Error:", error);
      if (interaction.deferred || interaction.replied) {
        interaction.editReply(v2EditError("Something went wrong.")).catch(() => {});
        return;
      }
      interaction.reply(v2ReplyError("Something went wrong.")).catch(() => {});
    }
  });
}
