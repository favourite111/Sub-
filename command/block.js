// Powered by Mr Frank
const config = require("../config.js");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
function fn(senderId) {
  if (!senderId) {
    return null;
  }
  const value = senderId.split(":")[0];
  if (value.endsWith("@s.whatsapp.net")) {
    return value;
  }
  if (value.endsWith("@lid")) {
    return null;
  }
  const number = value.split("@")[0];
  if (/^\d+$/.test(number)) {
    return number + "@s.whatsapp.net";
  }
  return null;
}
module.exports = {
  command: "block",
  aliases: ["blockuser", "banuser"],
  category: "moderation",
  description: "Block a user",
  usage: ".block (reply to user or mention)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const endsWith = chatId.endsWith("@g.us");
    const text2 = sock.user?.id || "";
    const value = fn(text2);
    const content = {
      text: "🚫",
      key: msg.key,
    };
    const options = {
      react: content,
    };
    await sock.sendMessage(chatId, options);
    try {
      let value2 = null;
      if (endsWith) {
        const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        if (quotedMessage) {
          value2 = msg.message.extendedTextMessage.contextInfo.participant;
        } else if (msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length) {
          value2 = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
        } else {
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
              "🚫 *Block User*\n\n❌ In a group, please reply to or mention the user you want to block.\n\nExample: Reply to user's message with .block\n\n> " +
              footer,
          };
          const sendOptions = {
            quoted: msg,
          };
          return sock.sendMessage(chatId, content3, sendOptions);
        }
      } else {
        value2 = chatId;
      }
      if (!value2) {
        const content2 = {
          text: "❌",
          key: msg.key,
        };
        const options2 = {
          react: content2,
        };
        await sock.sendMessage(chatId, options2);
        const content3 = {
          text: "❌ *Could not identify user to block.*\n\n> " + footer,
        };
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(chatId, content3, sendOptions);
      }
      let split = fn(value2);
      if (!split && value2.includes("@lid") && endsWith) {
        try {
          const groupMetadataResult = await sock.groupMetadata(chatId);
          const found = groupMetadataResult.participants.find(
            (item) => item.lid === value2 || item.lid?.split(":")[0] === value2.split("@")[0],
          );
          if (found?.id) {
            split = fn(found.id);
          }
        } catch (err) {}
      }
      if (!split) {
        const content2 = {
          text: "❌",
          key: msg.key,
        };
        const options2 = {
          react: content2,
        };
        await sock.sendMessage(chatId, options2);
        const content3 = {
          text: "❌ *Could not resolve user JID. Try mentioning them directly.*\n\n> " + footer,
        };
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(chatId, content3, sendOptions);
      }
      if (value && split === value) {
        const content2 = {
          text: "❌",
          key: msg.key,
        };
        const options2 = {
          react: content2,
        };
        await sock.sendMessage(chatId, options2);
        const content3 = {
          text: "❌ *Cannot block the bot itself.*\n\n> " + footer,
        };
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(chatId, content3, sendOptions);
      }
      await sock.updateBlockStatus(split, "block");
      const number = split.split("@")[0];
      const value4 =
        "╭━━━〔 *🚫 USER BLOCKED* 〕━━━┈\n┃\n┃ ✅ *User blocked successfully!*\n┃\n┣━━━〔 *📋 DETAILS* 〕━━━┈\n┃\n┃ • 👤 *User:* @" +
        number +
        "\n┃ • 📍 *Chat:* " +
        (endsWith ? "Group" : "Private") +
        "\n┃ • 🕒 *Time:* " +
        new Date().toLocaleString() +
        "\n┃\n┣━━━〔 *ℹ️ INFO* 〕━━━┈\n┃\n┃ • User will no longer be able to interact\n┃ • Use .unblock to allow them again\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
        footer;
      const options2 = {
        title: "🚫 BLOCK USER",
        body: "User: @" + number,
        thumbnailUrl: text,
        mediaType: 1,
        sourceUrl: config.repoLink || "https://github.com/mrfr8nk/SUBZERO-MD",
        renderLargerThumbnail: false,
        showAdAttribution: false,
      };
      const options3 = {
        externalAdReply: options2,
      };
      const content2 = {
        text: value4,
        mentions: [split],
        contextInfo: options3,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
      const content3 = {
        text: "✅",
        key: msg.key,
      };
      const options4 = {
        react: content3,
      };
      await sock.sendMessage(chatId, options4);
    } catch (err) {
      console.error("Block command error:", err);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
      const content3 = {
        text: "❌ *Error blocking user*\n\n" + err.message + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions);
    }
  },
};
