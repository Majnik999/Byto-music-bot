import { commands } from "../commands/index.js";

export function buildCommandRegistry() {
  const commandData = commands.map((c) => c.data.toJSON());
  const commandMap = new Map(commands.map((c) => [c.data.name, c]));
  return { commandData, commandMap };
}
