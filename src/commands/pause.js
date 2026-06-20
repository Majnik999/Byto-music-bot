import { SlashCommandBuilder } from "discord.js";
import { v2ReplyError, v2PublicEmojiMessage } from "../v2/ui/containers.js";

export default {
  data: new SlashCommandBuilder().setName("pause").setDescription("Pause playback"),
  async execute(interaction, client, manager) {
    const player = manager.get(interaction.guildId);
    if (!player) return interaction.reply(v2ReplyError("Nothing is playing."));
    await player.pause();
    return interaction.reply(v2PublicEmojiMessage("pause", "Paused."));
  }
};
