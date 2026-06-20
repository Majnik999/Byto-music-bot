import { SlashCommandBuilder } from "discord.js";
import { v2ReplyError, v2ChannelEmbedMessage } from "../v2/ui/containers.js";
import { createQueueEmbed } from "../v2/ui/embeds.js";

export default {
  data: new SlashCommandBuilder().setName("queue").setDescription("Show the queue"),
  async execute(interaction, client, manager) {
    const player = manager.get(interaction.guildId);
    if (!player) return interaction.reply(v2ReplyError("Queue is empty."));
    const embed = createQueueEmbed({ player });
    return interaction.reply(v2ChannelEmbedMessage(embed));
  }
};
