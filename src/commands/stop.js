import { SlashCommandBuilder } from "discord.js";
import { textChannelByGuildId } from "../utils/store.js";
import { disableLyricsOverlay } from "../v2/ui/lyricsOverlay.js";
import { v2ReplyError, v2PublicEmojiMessage } from "../v2/ui/containers.js";

export default {
  data: new SlashCommandBuilder().setName("stop").setDescription("Stop playback and disconnect"),
  async execute(interaction, client, manager) {
    const player = manager.get(interaction.guildId);
    if (!player) return interaction.reply(v2ReplyError("Nothing to stop."));
    textChannelByGuildId.delete(interaction.guildId);
    await disableLyricsOverlay({ guildId: interaction.guildId, client }).catch(() => {});
    await player.destroy();
    return interaction.reply(v2PublicEmojiMessage("stop", "Stopped and disconnected."));
  }
};
