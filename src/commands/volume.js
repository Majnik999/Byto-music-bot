import { SlashCommandBuilder } from "discord.js";
import { getEmoji } from "../utils/emoji.js";
import { v2ReplyError, v2PublicMessage, v2VolumePausedZeroNotice } from "../v2/ui/containers.js";

export default {
  data: new SlashCommandBuilder()
    .setName("volume")
    .setDescription("Set the player volume (1–100, set 0 to pause)")
    .addIntegerOption((o) =>
      o.setName("value").setDescription("Volume percent").setMinValue(0).setMaxValue(100).setRequired(true)
    ),
  async execute(interaction, client, manager) {
    const player = manager.get(interaction.guildId);
    if (!player) return interaction.reply(v2ReplyError("Nothing is playing."));
    const value = interaction.options.getInteger("value", true);
    await player.setVolume(value);
    if (value === 0) {
      await player.pause().catch(() => {});
      return interaction.reply(v2VolumePausedZeroNotice());
    }
    return interaction.reply(v2PublicMessage(`${getEmoji("volume")} Volume set to ${value}%.`));
  }
};
