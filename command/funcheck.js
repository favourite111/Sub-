// Powered by Mr Frank
const config = require("../config.js");
const items = [
  {
    command: "stupidcheck",
    aliases: ["stupid"],
    emoji: "🤪",
    label: "Stupid",
  },
  {
    command: "greatcheck",
    aliases: ["great"],
    emoji: "🏆",
    label: "Greatness",
  },
  {
    command: "gaycheck",
    aliases: ["gay"],
    emoji: "🌈",
    label: "Gay",
  },
  {
    command: "hotcheck",
    aliases: ["hot"],
    emoji: "🔥",
    label: "Hotness",
  },
  {
    command: "smartcheck",
    aliases: ["smart"],
    emoji: "🧠",
    label: "Intelligence",
  },
  {
    command: "evilcheck",
    aliases: ["evil"],
    emoji: "😈",
    label: "Evil",
  },
  {
    command: "coolcheck",
    aliases: ["cool"],
    emoji: "😎",
    label: "Coolness",
  },
  {
    command: "waifucheck",
    aliases: ["waifu"],
    emoji: "🌸",
    label: "Waifu Level",
  },
  {
    command: "uncleancheck",
    aliases: ["unclean"],
    emoji: "🤢",
    label: "Uncleanliness",
  },
  {
    command: "dogcheck",
    aliases: ["dog"],
    emoji: "🐶",
    label: "Dog Energy",
  },
  {
    command: "luckcheck",
    aliases: ["luck"],
    emoji: "🍀",
    label: "Luck",
  },
  {
    command: "richcheck",
    aliases: ["rich"],
    emoji: "💰",
    label: "Richness",
  },
  {
    command: "cutecheck",
    aliases: ["cute"],
    emoji: "🥰",
    label: "Cuteness",
  },
  {
    command: "crazycheck",
    aliases: ["crazy"],
    emoji: "🤯",
    label: "Craziness",
  },
  {
    command: "simpcheck",
    aliases: ["simpmeter"],
    emoji: "🙇",
    label: "Simp Level",
  },
];
function mathHelper(arg) {
  const number = Math.round(arg / 10);
  return "█".repeat(number) + "░".repeat(10 - number);
}
module.exports = items.map(({ command, aliases, emoji, label }) => ({
  command,
  aliases,
  category: "fun",
  description: "Check your " + label + " percentage",
  usage: "." + command,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = extra.senderId || msg.key.participant || msg.key.remoteJid;
    const pushName = msg.pushName || remoteJid.split("@")[0];
    const picked = Math.floor(Math.random() * 101);
    const value = mathHelper(picked);
    const value2 =
      picked >= 80
        ? "🔥 Extreme"
        : picked >= 60
          ? "⚡ High"
          : picked >= 40
            ? "✅ Average"
            : "💤 Low";
    const value3 =
      emoji +
      " *" +
      label +
      " Check*\n\n" +
      ("👤 *User:* " + pushName + "\n") +
      ("📊 *" + label + ":* " + picked + "%\n") +
      ("[" + value + "]\n") +
      ("🏷️ *Rating:* " + value2 + "\n\n") +
      ("> " + config.footer);
    const content = {
      text: value3,
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, content, sendOptions);
  },
}));
