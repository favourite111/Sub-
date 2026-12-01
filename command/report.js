// Powered by Mr Frank
const config = require("../config.js");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
const text2 = "https://i.postimg.cc/k4Kd698F/IMG-20250305-WA0000.jpg";
const text3 = "263719647303";
module.exports = {
  command: "report",
  aliases: ["bug", "feedback", "issue"],
  category: "misc",
  description: "Send a report to the developer",
  usage: ".report <message>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = msg.key.participant || msg.key.remoteJid;
    const number = remoteJid.split("@")[0];
    const endsWith = chatId.endsWith("@g.us");
    const text4 = msg.pushName || "Unknown";
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const content = {
        text:
          "╭━━━〔 *📬 REPORT SYSTEM* 〕━━━┈\n┃\n┃ 📝 *Please provide a report message*\n┃\n┣━━━〔 *📋 USAGE* 〕━━━┈\n┃\n┃ • .report <your message>\n┃\n┣━━━〔 *✨ EXAMPLES* 〕━━━┈\n┃\n┃ • .report Bot is not downloading songs\n┃ • .report Sticker command not working\n┃ • .report Feature request: add weather\n┃\n┣━━━〔 *ℹ️ INFO* 〕━━━┈\n┃\n┃ Your report will be sent directly to\n┃ the developer for quick resolution.\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(chatId, content, sendOptions);
    }
    const content = {
      text: "📬",
      key: msg.key,
    };
    const options = {
      react: content,
    };
    await sock.sendMessage(chatId, options);
    try {
      let value2 = endsWith ? "Group" : "Private Chat";
      if (endsWith) {
        try {
          const groupMetadataResult = await sock.groupMetadata(chatId);
          value2 = groupMetadataResult.subject || "Group Chat";
        } catch {}
      }
      const date = new Date().toLocaleString("en-US", {
        timeZone: process.env.TIMEZONE || "Africa/Harare",
        hour12: true,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      const caption =
        "╭━━━〔 *🚨 NEW REPORT* 〕━━━┈\n┃\n┃ 📬 *Report from SubZero User*\n┃\n┣━━━〔 *👤 USER INFO* 〕━━━┈\n┃\n┃ • *Number:* @" +
        number +
        "\n┃ • *Name:* " +
        text4 +
        "\n┃ • *Chat:* " +
        value2 +
        "\n┃ • *Type:* " +
        (endsWith ? "👥 Group" : "👤 Private") +
        "\n┃\n┣━━━〔 *📝 REPORT MESSAGE* 〕━━━┈\n┃\n┃ " +
        trimmed +
        "\n┃\n┣━━━〔 *📅 TIMESTAMP* 〕━━━┈\n┃\n┃ • " +
        date +
        "\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
        footer;
      const text5 = text3 + "@s.whatsapp.net";
      const options2 = {
        url: text2,
      };
      const newsletterInfo = {
        image: options2,
        caption,
        mentions: [remoteJid],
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
      await sock.sendMessage(text5, newsletterInfo);
      const caption2 =
        '╭━━━〔 *📬 REPORT SENT* 〕━━━┈\n┃\n┃ ✅ *Your report has been sent!*\n┃\n┣━━━〔 *📝 REPORT SUMMARY* 〕━━━┈\n┃\n┃ "' +
        trimmed.substring(0, 100) +
        (trimmed.length > 100 ? "..." : "") +
        "\"\n┃\n┣━━━〔 *✨ WHAT HAPPENS NEXT* 〕━━━┈\n┃\n┃ • Developer will review your report\n┃ • Fix will be applied if it's a bug\n┃ • Feature requests are considered\n┃ • You may be contacted for more info\n┃\n┣━━━〔 *⏱️ RESPONSE TIME* 〕━━━┈\n┃\n┃ Usually within 24-48 hours\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
        footer;
      const options4 = {
        url: text2,
      };
      const options5 = {
        image: options4,
        caption: caption2,
        mentions: [remoteJid],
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
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options5, sendOptions);
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options6 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options6);
    } catch (err) {
      console.error("Report command error:", err);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
      const content3 = {
        text:
          "❌ *Failed to send report*\n\nError: " +
          err.message +
          "\n\nPlease try again later.\n\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions);
    }
  },
};
