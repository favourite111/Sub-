// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const text = "https://api.princetechn.com/api/tools/encryptv3";
const apiKey = "prince";
const footer = config.footer;
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
const callback2 = async (arg, arg2 = 3) => {
  for (let count = 0; count < arg2; count++) {
    try {
      const options = {
        apikey: apiKey,
        code: arg,
      };
      const options2 = {
        params: options,
        timeout: 30000,
      };
      const { data } = await axios.get(text, options2);
      if (data?.success && data?.result?.encrypted_code) {
        return data.result.encrypted_code;
      }
      throw new Error("Encryption failed");
    } catch (err) {
      if (count === arg2 - 1) {
        throw err;
      }
      console.log("Attempt " + (count + 1) + " failed, retrying in 3s...");
      await callback(3000);
    }
  }
  throw new Error("All attempts failed");
};
const callback3 = (replace) => {
  const replaced = replace
    .replace(/[^a-zA-Z0-9]/g, "_")
    .substring(0, 20)
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
  const now = Date.now();
  return "encrypted_" + (replaced || "code") + "_" + now + ".js";
};
module.exports = {
  command: "encrypt",
  aliases: ["enc", "obfuscate", "protectcode"],
  category: "tools",
  description: "Encrypt/obfuscate JavaScript code",
  usage: ".encrypt <javascript code>",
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
          text: '🔐 *JavaScript Code Encryptor v3*\n\nUsage: .encrypt <javascript code>\n\nExamples:\n.encrypt console.log("Hello World")\n.encrypt function test() { return 42; }\n\n⚠️ *Note:* The encrypted code will be sent as a .js fileExamples:\n.encrypt console.log("Hello World")\n',
        },
        sendOptions,
      );
    }
    try {
      const content = {
        text: "🔐",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(
        chatId,
        {
          text: "🔐 Encrypting your code...\n\nPlease wait, this may take a few seconds.",
        },
        sendOptions,
      );
      const callback2Result = await callback2(trimmed);
      const callback3Result = callback3(trimmed);
      const data =
        "/**\n * Encrypted JavaScript Code\n * Generated: " +
        new Date().toISOString() +
        "\n * Original length: " +
        trimmed.length +
        " chars\n * Encrypted length: " +
        callback2Result.length +
        " chars\n * \n * This code has been encrypted/obfuscated using PrinceTech API v3\n * To execute, run this file in a JavaScript environment.\n */\n\n" +
        callback2Result;
      const fromResult = Buffer.from(data, "utf-8");
      const caption =
        "🔐 *Code Encrypted Successfully*\n\n📊 *Statistics:*\n" +
        ("• Original size: " + trimmed.length + " characters\n") +
        ("• Encrypted size: " + callback2Result.length + " characters\n") +
        ("• Expansion: " + Math.round((callback2Result.length / trimmed.length) * 100) + "%\n\n") +
        ("📁 *Filename:* " + callback3Result + "\n") +
        "📦 *Format:* JavaScript (.js)\n\n⚠️ *Note:* Save this file and run it with Node.js or in browser console.\n\n" +
        ("> " + footer);
      const options2 = {
        document: fromResult,
        mimetype: "application/javascript",
        fileName: callback3Result,
        caption,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options2, sendOptions2);
      if (sentMessage) {
        const options3 = {
          delete: sentMessage.key,
        };
        await sock.sendMessage(chatId, options3);
      }
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options3 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options3);
      const value = callback2Result.substring(0, 100) + (callback2Result.length > 100 ? "..." : "");
      const content3 = {
        text:
          "🔍 *Preview:*\n```javascript\n" +
          value +
          "\n```\n\n_Full code saved in the attached file._",
      };
      const sendOptions3 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions3);
    } catch (err) {
      console.error("Encrypt plugin error:", err.message);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      let text3 = "Failed to encrypt code. ";
      if (err.message.includes("timeout")) {
        text3 += "The request timed out. Please try again with shorter code.";
      } else if (err.message.includes("encryption failed")) {
        text3 += "The API could not encrypt your code. Check if it contains valid JavaScript.";
      } else {
        text3 += err.message || "Please try again later.";
      }
      const content2 = {
        text: "❌ " + text3 + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    }
  },
};
