import { env } from "./env.js";
import { createClient } from "./client.js";
import { buildCommandRegistry } from "./commands.js";
import { setupLavalink } from "../utils/lavalink.js";
import { attachHandlers } from "./handlers.js";

export async function start() {
  const client = createClient();
  const manager = setupLavalink(client);
  const { commandData, commandMap } = buildCommandRegistry();

  attachHandlers({ client, manager, env, commandMap, commandData });

  await client.login(env.discordToken);
}
