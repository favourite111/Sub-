// Powered by Mr Frank
const util = require("util");
const axios = require("axios");
const { proto, generateWAMessageFromContent } = require("@whiskeysockets/baileys");
const config = require("../config.js");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
const seen = new Set();
module.exports = {
  command: "eval",
  aliases: [">", "exec", "run"],
  category: "tools",
  description: "Execute JavaScript code (Use with caution!)",
  usage: "> <code>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const id = msg.key.id;
    let text2 = "";
    if (msg.message?.conversation?.startsWith(">")) {
      text2 = msg.message.conversation.slice(1).trim();
    } else if (msg.message?.extendedTextMessage?.text?.startsWith(">")) {
      text2 = msg.message.extendedTextMessage.text.slice(1).trim();
    } else if (args.length > 0) {
      text2 = args.join(" ").trim();
    }
    if (!text2) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            '⚡ *Eval Command*\n\nUsage: > <code>\nExample: > console.log("Hello World")\n\n⚠️ *Warning:* This executes JavaScript code directly. Use with caution!\n\n' +
            ("> " + footer),
        },
        sendOptions,
      );
    }
    if (seen.has(id)) {
      return;
    }
    seen.add(id);
    const content = {
      text: "⚡",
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
        text:
          "⚠️ *Executing code...*\n\n" +
          ("```\n" + text2.slice(0, 200) + (text2.length > 200 ? "..." : "") + "\n```\n\n") +
          "Please ensure this code is safe to run.",
      },
      sendOptions,
    );
    try {
      const options2 = {
        NODE_ENV: process.env.NODE_ENV,
      };
      const options3 = {
        env: options2,
        cwd: process.cwd,
        version: process.version,
      };
      const options4 = {
        sock,
        m: msg,
        axios,
        util,
        console,
        proto,
        generateWAMessageFromContent,
        Buffer,
        config,
        chatId,
        setTimeout,
        setInterval,
        clearTimeout,
        clearInterval,
        Math,
        Date,
        JSON,
        process: options3,
      };
      const options42 = options4;
      const constructor = Object.getPrototypeOf(async function () {}).constructor;
      let error;
      if (text2.includes("await") || text2.includes("\n")) {
        const text3 =
          "\n                    (async () => {\n                        try {\n                            " +
          text2 +
          "\n                        } catch (e) {\n                            return { error: e.toString() };\n                        }\n                    })()\n                ";
        const constructor2 = new constructor(...Object.keys(options42), text3);
        error = await constructor2(...Object.values(options42));
      } else {
        try {
          const value = new Function(...Object.keys(options42), "return " + text2);
          error = value(...Object.values(options42));
        } catch {
          const value = new Function(...Object.keys(options42), text2);
          error = value(...Object.values(options42));
        }
      }
      let value;
      if (error && typeof error === "object" && error.error) {
        value = "❌ Error:\n" + error.error;
      } else if (error === undefined) {
        value = "undefined";
      } else if (typeof error === "string") {
        value = error;
      } else {
        value = util.inspect(error, {
          depth: 2,
          maxArrayLength: 100,
          colors: false,
          compact: true,
          breakLength: 80,
        });
      }
      const count = 4000;
      const value2 =
        value.length > count ? value.slice(0, count) + "\n... (output truncated)" : value;
      const options5 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options5);
      let value3;
      try {
        const cached = await axios.get(text, {
          responseType: "arraybuffer",
          timeout: 5000,
        });
        value3 = cached.data;
      } catch {
        value3 = null;
      }
      const value4 =
        "⚡ *Eval Result*\n\n" + ("```javascript\n" + value2 + "\n```\n\n") + ("> " + footer);
      const content2 = {
        text: value4,
        contextInfo: {
          forwardingScore: 999,
          isForwarded: true,
          forwardedNewsletterMessageInfo: {
            newsletterJid: "120363404082008434@newsletter",
            newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕𝟕",
            serverMessageId: 1,
          },
        },
      };
      const content22 = content2;
      if (value3) {
        const options6 = {
          title: "⚡ SUBZERO EVAL",
          body: "JavaScript Execution",
          thumbnail: value3,
          mediaType: 1,
          sourceUrl: config.repoLink || "https://github.com/Mr Frank",
          renderLargerThumbnail: true,
          showAdAttribution: false,
        };
        content22.contextInfo.externalAdReply = options6;
      }
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content22, sendOptions2);
      const content3 = {
        text: "✅",
        key: msg.key,
      };
      const options6 = {
        react: content3,
      };
      await sock.sendMessage(chatId, options6);
    } catch (err) {
      console.error("Eval error:", err);
      try {
        const options2 = {
          delete: sentMessage.key,
        };
        await sock.sendMessage(chatId, options2);
      } catch {}
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
      const value =
        "❌ *Execution Error*\n\n" + ("```\n" + err.message + "\n```\n\n") + ("> " + footer);
      const content3 = {
        text: value,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions2);
    }
    setTimeout(() => seen.delete(id), 5000);
  },
};
