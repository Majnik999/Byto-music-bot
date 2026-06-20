import { SlashCommandBuilder } from "discord.js";
import { v2ReplyError, v2PublicEmojiMessage } from "../v2/ui/containers.js";

export default {
  data: new SlashCommandBuilder().setName("shuffle").setDescription("Shuffle the queue"),
  async execute(interaction, client, manager) {
    const player = manager.get(interaction.guildId);
    if (!player) return interaction.reply(v2ReplyError("Queue is empty."));
    player.queue.shuffle();
    return interaction.reply(v2PublicEmojiMessage("shuffle", "Shuffled."));
  }
};
