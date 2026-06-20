import { SlashCommandBuilder } from "discord.js";
import { getEmoji } from "../utils/emoji.js";
import { v2ReplyError, v2PublicMessage } from "../v2/ui/containers.js";

export default {
  data: new SlashCommandBuilder()
    .setName("loop")
    .setDescription("Set loop mode")
    .addStringOption((o) =>
      o
        .setName("mode")
        .setDescription("Loop mode")
        .setRequired(true)
        .addChoices(
          { name: "off", value: "none" },
          { name: "track", value: "track" },
          { name: "queue", value: "queue" }
        )
    ),
  async execute(interaction, client, manager) {
    const player = manager.get(interaction.guildId);
    if (!player) return interaction.reply(v2ReplyError("Nothing is playing."));
    const mode = interaction.options.getString("mode", true);
    await player.setLoop(mode);
    return interaction.reply(v2PublicMessage(`${getEmoji("loop")} Loop set to: ${mode}`));
  }
};
