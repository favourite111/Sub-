// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const items = [
  (arg) => "https://mistral.stacktoy.workers.dev/?apikey=Suhail&text=" + encodeURIComponent(arg),
  (arg) => "https://llama.gtech-apiz.workers.dev/?apikey=Suhail&text=" + encodeURIComponent(arg),
  (arg) => "https://mistral.gtech-apiz.workers.dev/?apikey=Suhail&text=" + encodeURIComponent(arg),
];
const callback = async (arg) => {
  for (const value of items) {
    try {
      const { data } = await axios.get(value(arg), {
        timeout: 15000,
      });
      const response = data?.data?.response;
      if (response && typeof response === "string" && response.trim()) {
        return response.trim();
      }
    } catch {
      continue;
    }
  }
  throw new Error("All AI APIs failed");
};
module.exports = {
  command: "gpt",
  aliases: ["ai", "chat", "ask", "mistral", "llama"],
  category: "ai",
  description: "Ask a question to AI",
  usage: ".gpt <question>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "🤖 *AI Assistant*\n\nUsage: `.gpt <your question>`\nExample: `.gpt explain quantum physics`",
        },
        sendOptions,
      );
    }
    try {
      const content = {
        text: "🤖",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const callbackResult = await callback(trimmed);
      const content2 = {
        text: callbackResult + "\n\n> " + config.footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    } catch (err) {
      console.error("AI Command Error:", err.message);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to get AI response. Please try again later.",
        },
        sendOptions,
      );
    }
  },
};
