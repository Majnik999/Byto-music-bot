import { SlashCommandBuilder } from "discord.js";
import { v2ReplyError, v2ChannelEmbedMessage } from "../v2/ui/containers.js";
import { createNowPlayingEmbed } from "../v2/ui/embeds.js";

export default {
  data: new SlashCommandBuilder().setName("nowplaying").setDescription("Show the current track"),
  async execute(interaction, client, manager) {
    const player = manager.get(interaction.guildId);
    const track = player?.current;
    if (!player || !track) return interaction.reply(v2ReplyError("Nothing is playing."));

    const embed = createNowPlayingEmbed({ track, player });
    return interaction.reply(v2ChannelEmbedMessage(embed));
  }
};
