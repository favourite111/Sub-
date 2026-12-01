// Powered by Mr Frank
const axios = require("axios");
const { channelInfo } = require("../utils/messageConfig.js");
module.exports = {
  command: "wasted",
  aliases: ["waste"],
  category: "group",
  description: "Waste someone in style!",
  usage: ".wasted @user",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    let value;
    if (msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
      value = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
    } else if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
      value = msg.message.extendedTextMessage.contextInfo.participant;
    }
    if (!value) {
      const content = {
        text: "Please mention someone or reply to their message to waste them!",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      let value2;
      try {
        value2 = await sock.profilePictureUrl(value, "image");
      } catch {
        value2 = "https://i.imgur.com/2wzGhpF.jpeg";
      }
      const cached = await axios.get(
        "https://some-random-api.com/canvas/overlay/wasted?avatar=" + encodeURIComponent(value2),
        {
          responseType: "arraybuffer",
        },
      );
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          image: Buffer.from(cached.data),
          caption:
            "⚰️ *Wasted* : " +
            (sock.store?.contacts?.[value]?.name ||
              sock.store?.contacts?.[value]?.notify ||
              (value.includes("@s.whatsapp.net")
                ? "+" + value.replace("@s.whatsapp.net", "")
                : "User")) +
            " 💀\n\nRest in pieces!",
          mentions: [value],
          ...channelInfo,
        },
        sendOptions,
      );
    } catch (err) {
      console.error("Error in wasted command:", err);
      const content = {
        text: "❌ Failed to create wasted image! Try again later.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
