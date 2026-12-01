// Powered by Mr Frank
const config = require("../config.js");
const commandHandler = require("../utils/commandHandler.js");
const fs = require("fs");
const path = require("path");
const items = ["✨", "🌟", "⭐", "💫", "🎯", "🎨", "🎪", "🎭"];
const items2 = ["✅", "🟢", "💚", "✔️", "☑️"];
const items3 = ["❌", "🔴", "⛔", "🚫", "❎"];
const items4 = ["⚡", "🚀", "💨", "⏱️", "🔥"];
const items5 = ["🐢", "🐌", "⏳", "⌛", "🕐"];
const options = {
  general: ["📱", "🔧", "⚙️", "🛠️"],
  owner: ["👑", "🔱", "💎", "🎖️"],
  admin: ["🛡️", "⚔️", "🔐", "👮"],
  group: ["👥", "👫", "🧑‍🤝‍🧑", "👨‍👩‍👧‍👦"],
  download: ["📥", "⬇️", "💾", "📦"],
  ai: ["🤖", "🧠", "💭", "🎯"],
  search: ["🔍", "🔎", "🕵️", "📡"],
  apks: ["📲", "📦", "💿", "🗂️"],
  info: ["ℹ️", "📋", "📊", "📄"],
  fun: ["🎮", "🎲", "🎰", "🎪"],
  stalk: ["👀", "🔭", "🕵️", "🎯"],
  games: ["🎮", "🕹️", "🎯", "🏆"],
  images: ["🖼️", "📸", "🎨", "🌄"],
  menu: ["📜", "📋", "📑", "📚"],
  tools: ["🔨", "🔧", "⚡", "🛠️"],
  stickers: ["🎭", "😀", "🎨", "🖼️"],
  quotes: ["💬", "📖", "✍️", "💭"],
  music: ["🎵", "🎶", "🎧", "🎤"],
  utility: ["📂", "🔧", "⚙️", "🛠️"],
};
function mathHelper(length) {
  return length[Math.floor(Math.random() * length.length)];
}
function fn(toLowerCase) {
  const items6 = options[toLowerCase.toLowerCase()] || ["📂", "📁", "🗂️", "📋"];
  return mathHelper(items6);
}
function fn2() {
  const date = new Date();
  const options2 = {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: config.timeZone || "UTC",
  };
  const options22 = options2;
  return date.toLocaleTimeString("en-US", options22);
}
module.exports = {
  command: "smenu",
  aliases: ["shelp", "smart", "help2"],
  category: "general",
  description: "Interactive smart menu with live status",
  usage: ".smenu",
  isPrefixless: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const filePath = path.join(process.cwd(), "assets/thumb.png");
      const value = fs.existsSync(filePath) ? fs.readFileSync(filePath) : null;
      const fromResult = Array.from(commandHandler.categories.keys());
      const getDiagnosticsResult = commandHandler.getDiagnostics();
      const value2 = mathHelper(items);
      const value3 = mathHelper(items2);
      const value4 = mathHelper(items3);
      const value5 = mathHelper(items4);
      const value6 = mathHelper(items5);
      let text = value2 + " *" + (config.botName || "SubZero MD") + "* " + value2 + "\n\n";
      text += "┏━━━━━━━━━━━━━━━━┓\n";
      text += "┃ 📱 *Bot:* " + (config.botName || "SubZero MD") + "\n";
      text += "┃ 🔖 *Version:* " + (config.version || "6.0.0") + "\n";
      text += "┃ 👤 *Owner:* " + (config.botOwner || "Unknown") + "\n";
      text += "┃ ⏰ *Time:* " + fn2() + "\n";
      text += "┃ ℹ️ *Prefix:* " + (config.prefixes ? config.prefixes.join(", ") : ".") + "\n";
      text += "┃ 📊 *Plugins:* " + commandHandler.commands.size + "\n";
      text += "┗━━━━━━━━━━━━━━━━┛\n\n";
      const filtered = getDiagnosticsResult.slice(0, 3).filter((item) => item.usage > 0);
      if (filtered.length > 0) {
        text += "🔥 *TOP COMMANDS:*\n";
        filtered.forEach((entry, entry2) => {
          const value7 = entry2 === 0 ? "🥇" : entry2 === 1 ? "🥈" : "🥉";
          text += value7 + " ." + entry.command + " • " + entry.usage + " uses\n";
        });
        text += "\n";
      }
      for (const toUpperCase of fromResult) {
        const value7 = fn(toUpperCase);
        text += value7 + " *" + toUpperCase.toUpperCase() + "*\n";
        text += "┌─────────────────\n";
        const getCommandsByCategoryResult = commandHandler.getCommandsByCategory(toUpperCase);
        getCommandsByCategoryResult.forEach((entry, entry2) => {
          const value8 = entry2 === getCommandsByCategoryResult.length - 1;
          const value9 = value8 ? "└" : "├";
          const has = commandHandler.disabledCommands.has(entry.toLowerCase());
          const found = getDiagnosticsResult.find((item) => item.command === entry.toLowerCase());
          const value10 = has ? value4 : value3;
          let text2 = "";
          if (found && !has) {
            const number = parseFloat(found.average_speed);
            if (number > 0 && number < 100) {
              text2 = " " + value5;
            } else if (number > 1000) {
              text2 = " " + value6;
            }
          }
          text += value9 + "─ " + value10 + " ." + entry + text2 + "\n";
        });
        text += "\n";
      }
      text += "┌────────────────\n";
      text += "├  💡 *LEGEND*\n";
      text += "├─ " + value3 + " Active Command\n";
      text += "├─ " + value4 + " Disabled Command\n";
      text += "├─ " + value5 + " Fast Response\n";
      text += "├─ " + value6 + " Slow Response\n";
      text += "⁠└────────────────";
      const newsletterInfo = {
        newsletterJid: "120363319098372999@newsletter",
        newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕7",
        serverMessageId: -1,
      };
      const options3 = {
        forwardingScore: 1,
        isForwarded: true,
        forwardedNewsletterMessageInfo: newsletterInfo,
      };
      const options32 = options3;
      const value7 = value
        ? {
            image: value,
            caption: text,
            contextInfo: options32,
          }
        : {
            text,
            contextInfo: options32,
          };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, value7, sendOptions);
    } catch (err) {
      console.error("Menu Error:", err);
      const content = {
        text: "❌ *Menu Error*\n\n" + err.message,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
