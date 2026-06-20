import { REST, Routes } from "discord.js";

export async function registerCommands({ token, clientId, guildId, commandData }) {
  const rest = new REST({ version: "10" }).setToken(token);
  if (guildId) {
    await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commandData });
    return { scope: "guild", guildId };
  }
  await rest.put(Routes.applicationCommands(clientId), { body: commandData });
  return { scope: "global", guildId: null };
}
