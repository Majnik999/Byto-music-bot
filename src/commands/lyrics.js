import { SlashCommandBuilder } from "discord.js";
import { toggleLyricsOverlay } from "../v2/ui/lyricsOverlay.js";

export default {
  data: new SlashCommandBuilder().setName("lyrics").setDescription("Toggle synced lyrics overlay"),
  async execute(interaction, client, manager) {
    await interaction.deferReply({ ephemeral: true });
    await toggleLyricsOverlay({ interaction, client, manager });
  }
};
