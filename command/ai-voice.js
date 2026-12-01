// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const footer = config.footer;
const text = "120363404082008434@newsletter";
const text2 = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
module.exports = {
  command: "aivoice",
  aliases: ["aiv", "voiceai", "aisv", "ai-voice"],
  category: "ai",
  description: "AI voice search with audio response",
  usage: ".aivoice <your question>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = msg.key.participant || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "🎤 *AI Voice Assistant*\n\nUsage: .aivoice <your question>\n\nExamples:\n.aivoice What is the capital of France?\n.aivoice Tell me a joke\n.aivoice Hi\n\n" +
            ("> " + footer),
        },
        sendOptions,
      );
    }
    const content = {
      text: "⏳",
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
        text: "🎤 *AI Voice Assistant*\n\n⏳ Generating response... Please wait.",
      },
      sendOptions,
    );
    try {
      if (trimmed.toLowerCase() === "hi" || trimmed.toLowerCase() === "hello") {
        const text3 = "Hello! I'm your SubZero AI voice assistant. How can I help you today?";
        const cached = await axios.get(
          "https://ab-text-voice.abrahamdw882.workers.dev/?q=" +
            encodeURIComponent(text3) +
            "&voicename=jane",
        );
        const requestOptions = {
          responseType: "arraybuffer",
          headers: {},
          timeout: 30000,
        };
        requestOptions.headers["User-Agent"] = "Mozilla/5.0";
        const cached2 = await axios.get(cached.data.url, requestOptions);
        const fromResult = Buffer.from(cached2.data);
        const options3 = {
          delete: sentMessage.key,
        };
        await sock.sendMessage(chatId, options3);
        const newsletterInfo = {
          newsletterJid: text,
          newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕𝟕",
          serverMessageId: 1,
        };
        const options5 = {
          title: "🎤 AI Voice Response",
          body: "Greeting Message",
          thumbnailUrl: text2,
          mediaType: 1,
          sourceUrl: config.repoLink || "https://github.com/Mr Frank",
          renderLargerThumbnail: true,
          showAdAttribution: false,
        };
        const options6 = {
          forwardingScore: 999,
          isForwarded: true,
          forwardedNewsletterMessageInfo: newsletterInfo,
          externalAdReply: options5,
        };
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            audio: fromResult,
            mimetype: "audio/mpeg",
            fileName: "SubZero_AI_Greeting_" + Date.now() + ".mp3",
            ptt: false,
            contextInfo: options6,
          },
          sendOptions2,
        );
        const content2 = {
          text: "✅",
          key: msg.key,
        };
        const options7 = {
          react: content2,
        };
        await sock.sendMessage(chatId, options7);
        return;
      }
      const senderIsOwnerOrSudo = msg.key.fromMe || extra.senderIsOwnerOrSudo;
      const text3 =
        "\nYou are SubZero AI voice assistant. Respond conversationally but concisely in 2-3 sentences maximum.\nUser role: " +
        (senderIsOwnerOrSudo ? "OWNER" : "REGULAR USER") +
        "\n\nSTRICT RULES:\n- Direct and friendly response\n- No markdown or special characters\n- No follow-up questions\n- No suggestions\n- End immediately after answering\n";
      const value = text3 + "\n\nUser query: " + trimmed;
      const cached = await axios.get(
        "https://capilotapi.vercel.app/?q=" + encodeURIComponent(value),
      );
      let text4 = cached.data?.response || "";
      const items = [
        "if you want",
        "i can also",
        "let me know if",
        "would you like me",
        "as an ai",
        "as an AI",
        "I cannot",
        "I can't",
      ];
      items.forEach((entry) => {
        text4 = text4.replace(new RegExp(entry, "gi"), "");
      });
      text4 = text4.replace(/[*_#`\[\]()]/g, "").trim();
      if (!text4 || text4.length < 10) {
        text4 = "I couldn't find information about that. Please try another question.";
      }
      const cached2 = await axios.get(
        "https://ab-text-voice.abrahamdw882.workers.dev/?q=" +
          encodeURIComponent(text4) +
          "&voicename=jane",
      );
      const cached3 = await axios.get(cached2.data.url, {
        responseType: "arraybuffer",
        headers: {
          "User-Agent": "Mozilla/5.0",
          Accept: "audio/mpeg",
        },
        timeout: 30000,
      });
      const fromResult = Buffer.from(cached3.data);
      const options2 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options2);
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          audio: fromResult,
          mimetype: "audio/mpeg",
          fileName: "SubZero_AI_" + Date.now() + ".mp3",
          ptt: false,
          contextInfo: {
            forwardingScore: 999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: text,
              newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕𝟕",
              serverMessageId: 1,
            },
            externalAdReply: {
              title: text4.substring(0, 40) + (text4.length > 40 ? "..." : ""),
              body: "Query: " + trimmed.substring(0, 40) + (trimmed.length > 40 ? "..." : ""),
              thumbnailUrl: text2,
              mediaType: 1,
              sourceUrl: config.repoLink || "https://github.com/Mr Frank",
              renderLargerThumbnail: true,
              showAdAttribution: false,
            },
          },
        },
        sendOptions2,
      );
      const content2 = {
        text:
          "🎤 *AI Response*\n\n*Query:* " + trimmed + "\n\n*Answer:* " + text4 + "\n\n> " + footer,
      };
      const sendOptions3 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions3);
      const content3 = {
        text: "✅",
        key: msg.key,
      };
      const options3 = {
        react: content3,
      };
      await sock.sendMessage(chatId, options3);
    } catch (err) {
      console.error("AI Voice plugin error:", err.message);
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
      const value = err.message.includes("timeout")
        ? "Request timeout. Please try again."
        : "Failed to generate audio response. Please try again.";
      const content3 = {
        text: "❌ *Error*\n\n" + value + "\n\n> " + footer,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions2);
    }
  },
};
