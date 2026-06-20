import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import { getEmoji } from "../../utils/emoji.js";

// Brand / informational button shown on all messages to make them component-based
const brandButton = new ButtonBuilder()
  .setCustomId("mymusic_brand")
  .setLabel("MyMusic v2")
  .setStyle(ButtonStyle.Secondary)
  .setDisabled(true);
const brandRow = new ActionRowBuilder().addComponents(brandButton);

function wrapWithComponents(obj) {
  return { ...obj, components: [brandRow] };
}

export function v2ErrorText(message) {
  return `${getEmoji("error")} ${message}`;
}

export function v2SuccessText(message) {
  return `${getEmoji("success")} ${message}`;
}

export function v2PublicMessage(message) {
  return wrapWithComponents({ content: message });
}

export function v2PublicEmojiMessage(emojiName, message) {
  const e = getEmoji(emojiName);
  return wrapWithComponents({ content: e ? `${e} ${message}` : message });
}

export function v2ReplyError(message) {
  return wrapWithComponents({ content: v2ErrorText(message), ephemeral: true });
}

export function v2ReplySuccess(message) {
  return wrapWithComponents({ content: v2SuccessText(message), ephemeral: true });
}

export function v2EditError(message) {
  return wrapWithComponents({ content: v2ErrorText(message) });
}

export function v2EditSuccess(message) {
  return wrapWithComponents({ content: v2SuccessText(message) });
}

export function v2VolumePausedZeroNotice() {
  return wrapWithComponents({ content: "This song has been paused because the volume was set to 0%" });
}

// Helpers for non-interaction channel sends
export function v2ChannelMessage(content) {
  return wrapWithComponents({ content });
}

export function v2ChannelEmbedMessage(embed) {
  return wrapWithComponents({ embeds: [embed] });
}
