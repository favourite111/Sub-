// Powered by Mr Frank
const axios = require("axios");
const fs = require("fs");
const path = require("path");
module.exports = {
  command: "addplugin",
  aliases: ["installplugin", "install"],
  category: "owner",
  description: "Install a plugin from a GitHub Gist URL (owner only)",
  usage: ".addplugin <Gist URL>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const arg = args?.[0];
    if (!arg) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "Please provide a plugin URL.\nExample: .addplugin https://gist.github.com/username/gistid",
        },
        sendOptions,
      );
    }
    const matchResult = arg.match(/(?:\/|gist\.github\.com\/)([a-fA-F0-9]+)/);
    if (!matchResult) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "❌ Invalid plugin URL.",
        },
        sendOptions,
      );
    }
    const value = matchResult[1];
    const text = "https://api.github.com/gists/" + value;
    try {
      const cached = await axios.get(text);
      const data = cached.data;
      if (!data || !data.files) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ No valid files found in the Gist.",
          },
          sendOptions,
        );
      }
      const joinedPath = path.join(process.cwd(), "subzero");
      for (const value2 of Object.values(data.files)) {
        const filename = value2.filename;
        const joinedPath2 = path.join(joinedPath, filename);
        await fs.promises.writeFile(joinedPath2, value2.content);
      }
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "*✅ Successfully installed plugin from Gist.*",
        },
        sendOptions,
      );
    } catch (err) {
      console.error("install plugin error:", err);
      const content = {
        text: "❌ Error fetching or saving the plugin: " + err.message,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
