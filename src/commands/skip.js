import { SlashCommandBuilder } from "discord.js";
import { v2ReplyError, v2PublicEmojiMessage } from "../v2/ui/containers.js";

export default {
  data: new SlashCommandBuilder().setName("skip").setDescription("Skip the current track"),
  async execute(interaction, client, manager) {
    const player = manager.get(interaction.guildId);
    if (!player) return interaction.reply(v2ReplyError("Nothing is playing."));
    await player.skip();
    return interaction.reply(v2PublicEmojiMessage("skip", "Skipped."));
  }
};
