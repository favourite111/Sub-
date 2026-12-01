// Powered by Mr Frank
const { channelInfo } = require("../utils/messageConfig.js");
const callback = (senderId) => {
  if (!senderId) {
    return null;
  }
  const length = senderId
    .replace("@s.whatsapp.net", "")
    .replace("@lid", "")
    .replace("@g.us", "")
    .split(":")[0];
  if (length.length < 10 && senderId.includes("@lid")) {
    return null;
  }
  return length;
};
const number = async (senderId, store, text) => {
  try {
    if (text?.trim()) {
      return text.trim();
    }
    if (store.store?.contacts?.[senderId]) {
      const value = store.store.contacts[senderId];
      if (value.name || value.notify) {
        return value.name || value.notify;
      }
    }
    const callbackResult = callback(senderId);
    if (callbackResult && callbackResult.length >= 10) {
      return "+" + callbackResult;
    }
    return senderId.split("@")[0].split(":")[0];
  } catch {
    return senderId.split("@")[0].split(":")[0];
  }
};
const items = [
  "Intelligent",
  "Creative",
  "Determined",
  "Ambitious",
  "Caring",
  "Charismatic",
  "Confident",
  "Empathetic",
  "Energetic",
  "Friendly",
  "Generous",
  "Honest",
  "Humorous",
  "Imaginative",
  "Independent",
  "Intuitive",
  "Kind",
  "Logical",
  "Loyal",
  "Optimistic",
  "Passionate",
  "Patient",
  "Persistent",
  "Reliable",
  "Resourceful",
  "Sincere",
  "Thoughtful",
  "Understanding",
  "Versatile",
  "Wise",
];
module.exports = {
  command: "character",
  aliases: ["personality", "traits"],
  category: "group",
  description: "Analyze someone's character traits",
  usage: ".character @user",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
    let participant =
      contextInfo?.mentionedJid?.[0] || contextInfo?.participant || msg.key.participant;
    if (!participant) {
      const content = {
        text: "❌ Please mention someone or reply to their message to analyze their character!",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(chatId, content, sendOptions);
    }
    if (participant.includes("@lid") && sock.store?.contacts) {
      const found = Object.keys(sock.store.contacts).find(
        (item) => sock.store.contacts[item]?.lid === participant,
      );
      if (found) {
        participant = found;
      }
    }
    try {
      let value;
      try {
        value = await sock.profilePictureUrl(participant, "image");
      } catch {
        value = "https://i.imgur.com/2wzGhpF.jpeg";
      }
      let value2;
      if (participant.includes("@lid")) {
        const value3 = sock.store?.contacts?.[participant];
        value2 = value3?.name || value3?.notify || "Unknown User";
      } else {
        value2 =
          (await sock.getName(participant)) || "+" + participant.replace("@s.whatsapp.net", "");
      }
      const picked = Math.floor(Math.random() * 3) + 3;
      const items2 = [];
      while (items2.length < picked) {
        const search = items[Math.floor(Math.random() * items.length)];
        if (!items2.includes(search)) {
          items2.push(search);
        }
      }
      const mapped = items2.map(
        (item) => "• " + item + ": " + (Math.floor(Math.random() * 41) + 60) + "%",
      );
      const text =
        "🔮 *Character Analysis* 🔮\n\n" +
        ("👤 *User:* " + value2 + "\n\n") +
        ("✨ *Key Traits:*\n" + mapped.join("\n") + "\n\n") +
        ("🎯 *Overall Rating:* " + (Math.floor(Math.random() * 21) + 80) + "%\n\n") +
        "_Note: This is a fun analysis, don't take it seriously!_";
      const options = {
        url: value,
      };
      const options2 = {
        image: options,
        caption: text,
        mentions: [participant],
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options2, sendOptions);
    } catch {
      const content = {
        text: "❌ Failed to analyze character! Try again later.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
