// Powered by Mr Frank
const { setAntitag, getAntitag, removeAntitag } = require("../utils/index.js");
async function handleTagDetection(sock, chatId, msg, senderId) {
  try {
    const getAntitagResult = await getAntitag(chatId, "on");
    if (!getAntitagResult || !getAntitagResult.enabled) {
      return;
    }
    const items = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
    const text =
      msg.message?.conversation ||
      msg.message?.extendedTextMessage?.text ||
      msg.message?.imageMessage?.caption ||
      msg.message?.videoMessage?.caption ||
      "";
    const items2 = text.match(/@[\d+\s\-()~.]+/g) || [];
    const items3 = text.match(/@\d{10,}/g) || [];
    const items4 = [...new Set([...items, ...items2, ...items3])];
    const seen = new Set();
    items3.forEach((entry) => {
      const matchResult = entry.match(/@(\d+)/);
      if (matchResult) {
        seen.add(matchResult[1]);
      }
    });
    const length = items.length;
    const size = seen.size;
    const maxResult = Math.max(length, size);
    if (maxResult >= 3) {
      const groupMetadataResult = await sock.groupMetadata(chatId);
      const items5 = groupMetadataResult.participants || [];
      const ceilResult = Math.ceil(items5.length * 0.5);
      const value = size >= 10 || (size >= 5 && size >= ceilResult);
      if (maxResult >= ceilResult || value) {
        const text2 = getAntitagResult.action || "delete";
        if (text2 === "delete") {
          await sock.sendMessage(chatId, {
            delete: {
              remoteJid: chatId,
              fromMe: false,
              id: msg.key.id,
              participant: senderId,
            },
          });
          await sock.sendMessage(chatId, {
            text:
              "⚠️ *Tagall Detected!*\n\n@" +
              senderId.split("@")[0] +
              ", tagging all members is not allowed.",
            mentions: [senderId],
          });
        } else if (text2 === "kick") {
          await sock.sendMessage(chatId, {
            delete: {
              remoteJid: chatId,
              fromMe: false,
              id: msg.key.id,
              participant: senderId,
            },
          });
          try {
            await sock.groupParticipantsUpdate(chatId, [senderId], "remove");
            await sock.sendMessage(chatId, {
              text:
                "🚫 *Antitag Action!*\n\n@" +
                senderId.split("@")[0] +
                " has been removed for tagging all members.",
              mentions: [senderId],
            });
          } catch (err) {
            await sock.sendMessage(chatId, {
              text: "⚠️ Failed to remove user. Make sure the bot is an admin.",
            });
          }
        }
      }
    }
  } catch (err) {
    console.error("Error in tag detection:", err);
  }
}
module.exports = {
  command: "antitag",
  aliases: ["at", "tagblock"],
  category: "admin",
  description: "Prevent users from tagging all members",
  usage: ".antitag <on|off|set>",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const option = args[0]?.toLowerCase();
    if (!option) {
      const getAntitagResult = await getAntitag(chatId, "on");
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "*🏷️ ANTITAG SETUP*\n\n" +
            ("*Current Status:* " +
              (getAntitagResult?.enabled ? "✅ Enabled" : "❌ Disabled") +
              "\n") +
            ("*Current Action:* " + (getAntitagResult?.action || "Not set") + "\n\n") +
            "*Commands:*\n• `.antitag on` - Enable\n• `.antitag off` - Disable\n• `.antitag set delete` - Delete tagall messages\n• `.antitag set kick` - Kick users who tagall\n\n*Detection:*\n• Detects mentions of 50%+ members\n• Catches bot tagall patterns\n• Protects against spam tagging",
        },
        sendOptions,
      );
      return;
    }
    switch (option) {
      case "on":
        const getAntitagResult = await getAntitag(chatId, "on");
        if (getAntitagResult?.enabled) {
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "⚠️ *Antitag is already enabled*",
            },
            sendOptions,
          );
          return;
        }
        const setAntitag2 = await setAntitag(chatId, "on", "delete");
        const content = {
          text: setAntitag2
            ? "✅ *Antitag enabled successfully!*\n\nDefault action: Delete tagall messages"
            : "❌ *Failed to enable antitag*",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        break;
      case "off":
        await removeAntitag(chatId, "on");
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ *Antitag disabled*\n\nUsers can now tag all members.",
          },
          sendOptions2,
        );
        break;
      case "set":
        if (args.length < 2) {
          const sendOptions3 = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "❌ *Please specify an action*\n\nUsage: `.antitag set delete | kick`",
            },
            sendOptions3,
          );
          return;
        }
        const lower = args[1].toLowerCase();
        if (!["delete", "kick"].includes(lower)) {
          const sendOptions3 = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "❌ *Invalid action*\n\nChoose: delete or kick",
            },
            sendOptions3,
          );
          return;
        }
        const setAntitag3 = await setAntitag(chatId, "on", lower);
        const options = {
          delete: "Delete tagall messages and warn users",
          kick: "Delete messages and remove users from group",
        };
        const content2 = {
          text: setAntitag3
            ? "✅ *Antitag action set to: " + lower + "*\n\n" + options[lower]
            : "❌ *Failed to set antitag action*",
        };
        const sendOptions3 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions3);
        break;
      case "status":
      case "get":
        const getAntitagResult2 = await getAntitag(chatId, "on");
        const sendOptions4 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "*🏷️ ANTITAG STATUS*\n\n" +
              ("*Status:* " + (getAntitagResult2?.enabled ? "✅ Enabled" : "❌ Disabled") + "\n") +
              ("*Action:* " + (getAntitagResult2?.action || "Not set") + "\n\n") +
              "*What happens when tagall is detected:*\n" +
              ("" +
                (getAntitagResult2?.action === "delete"
                  ? "• Message is deleted\n• User gets warning"
                  : "")) +
              ((getAntitagResult2?.action === "kick"
                ? "• Message is deleted\n• User is removed from group"
                : "") +
                "\n\n") +
              "*Detection threshold:* 50% of group members or 10+ mentions",
          },
          sendOptions4,
        );
        break;
      default:
        const sendOptions5 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ *Invalid command*\n\nUse `.antitag` to see available options.",
          },
          sendOptions5,
        );
    }
  },
  handleTagDetection,
};
module.exports.handleTagDetection = handleTagDetection;
