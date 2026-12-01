// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
const items = [
  "💘",
  "💝",
  "💖",
  "💗",
  "💓",
  "💞",
  "💕",
  "💟",
  "❣️",
  "❤️",
  "🧡",
  "💛",
  "💚",
  "💙",
  "💜",
  "🤎",
  "🖤",
  "🤍",
  "♥️",
  "🎈",
  "🎁",
  "💌",
  "💐",
  "😘",
  "🤗",
  "🌸",
  "🌹",
  "🥀",
  "🌺",
  "🌼",
  "🌷",
  "🍁",
  "⭐️",
  "🌟",
  "😊",
  "🥰",
  "😍",
  "🤩",
  "☺️",
];
let flag = false;
lightweightStore
  .getSetting("global", "autoReaction")
  .then((enabled) => {
    if (enabled?.enabled !== undefined) {
      flag = enabled.enabled;
    }
  })
  .catch(() => {});
let count = 0;
function mathHelper(length) {
  return length[Math.floor(Math.random() * length.length)];
}
module.exports = {
  command: "autoreact",
  aliases: ["areact"],
  category: "owner",
  description: "Toggle auto-react to messages",
  usage: ".autoreact on/off",
  ownerOnly: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    if (!args[0] || !["on", "off"].includes(args[0])) {
      const content = {
        text: "*Usage:*\n.autoreact on/off",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    flag = args[0] === "on";
    const options = {
      enabled: flag,
    };
    await lightweightStore.saveSetting("global", "autoReaction", options);
    const content = {
      text: flag ? "*✅ Auto-react enabled*" : "*❌ Auto-react disabled*",
      ...channelInfo,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    if (sock.__autoReactAttached) {
      return;
    }
    sock.ev.on("messages.upsert", async ({ messages }) => {
      if (!flag) {
        return;
      }
      for (const value of messages) {
        if (!value?.message) {
          continue;
        }
        if (value.key.fromMe) {
          continue;
        }
        const text = value.message.conversation || value.message.extendedTextMessage?.text || "";
        if (!text) {
          continue;
        }
        if (/^[!#.$%^&*+=?<>]/.test(text)) {
          continue;
        }
        const now = Date.now();
        if (now - count < 2000) {
          continue;
        }
        await sock.sendMessage(value.key.remoteJid, {
          react: {
            text: mathHelper(items),
            key: value.key,
          },
        });
        count = now;
      }
    });
    sock.__autoReactAttached = true;
  },
};
