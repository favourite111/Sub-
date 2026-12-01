// Powered by Mr Frank
const config = require("../config.js");
const text = "https://apis.prexzyvilla.site/ai";
async function fn(arg, arg2) {
  const response = await fetch(text + "/" + arg + "?text=" + encodeURIComponent(arg2));
  if (!response.ok) {
    throw new Error("API error " + response.status);
  }
  const jsonResult = await response.json();
  return jsonResult?.data || jsonResult?.result || jsonResult?.answer || "";
}
function sendHelper({ command, aliases = [], endpoint, emoji, label }) {
  return {
    command,
    aliases,
    category: "ai",
    description: "Chat with " + label,
    usage: "." + command + " <your question>",
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      let trimmed = args.join(" ").trim();
      if (!trimmed) {
        const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        trimmed = quotedMessage?.conversation || quotedMessage?.extendedTextMessage?.text || "";
      }
      const content = {
        text: emoji + " *Usage:* ." + command + " <your question>",
      };
      const sendOptions = {
        quoted: msg,
      };
      if (!trimmed) {
        return sock.sendMessage(chatId, content, sendOptions);
      }
      const content2 = {
        text: "💭",
        key: msg.key,
      };
      const options = {
        react: content2,
      };
      await sock.sendMessage(chatId, options);
      try {
        const match = await fn(endpoint, trimmed);
        const content3 = {
          text: "⚠️ *" + label + " returned no response. Try again.*",
        };
        const sendOptions2 = {
          quoted: msg,
        };
        if (!match) {
          return sock.sendMessage(chatId, content3, sendOptions2);
        }
        const items = match.match(/[\s\S]{1,3000}/g) || [match];
        for (let count = 0; count < items.length; count++) {
          const value = count === 0 ? emoji + " *" + label + "*\n\n" : "";
          const sendOptions3 = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: value + items[count],
            },
            count === 0 ? sendOptions3 : {},
          );
        }
        const content4 = {
          text: "✅",
          key: msg.key,
        };
        const options2 = {
          react: content4,
        };
        await sock.sendMessage(chatId, options2);
      } catch (err) {
        const content3 = {
          text: "❌ *" + label + " unavailable.* Try again later.",
        };
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content3, sendOptions2);
        const content4 = {
          text: "❌",
          key: msg.key,
        };
        const options2 = {
          react: content4,
        };
        await sock.sendMessage(chatId, options2);
      }
    },
  };
}
module.exports = [
  sendHelper({
    command: "grok",
    aliases: ["grok-ai"],
    endpoint: "grok",
    emoji: "🤖",
    label: "Grok AI",
  }),
  sendHelper({
    command: "metaai",
    aliases: ["meta", "meta-ai"],
    endpoint: "meta-ai",
    emoji: "🦙",
    label: "Meta AI",
  }),
  sendHelper({
    command: "qwen",
    aliases: ["qwenai"],
    endpoint: "qwen",
    emoji: "🧬",
    label: "Qwen AI",
  }),
  sendHelper({
    command: "deepseek",
    aliases: ["dsai", "deep"],
    endpoint: "deepseek",
    emoji: "🔬",
    label: "DeepSeek AI",
  }),
];
