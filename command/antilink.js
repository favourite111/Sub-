// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
const isOwner = require("../utils/isOwner.js");
const isAdmin = require("../utils/isAdmin.js");
async function fn(data, arg2, arg3) {
  try {
    const options = {
      enabled: true,
      action: arg3,
      type: arg2,
    };
    await lightweightStore.saveSetting(data, "antilink", options);
    return true;
  } catch (err) {
    console.error("Error setting antilink:", err);
    return false;
  }
}
async function fn2(arg, arg2) {
  try {
    const setting = await lightweightStore.getSetting(arg, "antilink");
    return setting || null;
  } catch (err) {
    console.error("Error getting antilink:", err);
    return null;
  }
}
async function fn3(data, arg2) {
  try {
    await lightweightStore.saveSetting(data, "antilink", {
      enabled: false,
      action: null,
      type: null,
    });
    return true;
  } catch (err) {
    console.error("Error removing antilink:", err);
    return false;
  }
}
async function handleLinkDetection(sock, chatId, msg, arg2, senderId) {
  try {
    const value = await fn2(chatId, "on");
    if (!value?.enabled) {
      return;
    }
    const isOwner2 = await isOwner(senderId, sock, chatId);
    if (isOwner2) {
      return;
    }
    try {
      const { isSenderAdmin } = await isAdmin(sock, chatId, senderId);
      if (isSenderAdmin) {
        return;
      }
    } catch (err) {}
    const text = value.action || "delete";
    let flag = false;
    let text2 = "";
    const options = {
      whatsappGroup: /chat\.whatsapp\.com\/[A-Za-z0-9]{20,}/i,
      whatsappChannel: /wa\.me\/channel\/[A-Za-z0-9]{20,}/i,
      telegram: /t\.me\/[A-Za-z0-9_]+/i,
      allLinks: /https?:\/\/\S+|www\.\S+|(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?/i,
    };
    if (options.whatsappGroup.test(arg2)) {
      flag = true;
      text2 = "WhatsApp Group";
    } else if (options.whatsappChannel.test(arg2)) {
      flag = true;
      text2 = "WhatsApp Channel";
    } else if (options.telegram.test(arg2)) {
      flag = true;
      text2 = "Telegram";
    } else if (options.allLinks.test(arg2)) {
      flag = true;
      text2 = "Link";
    }
    if (!flag) {
      return;
    }
    const id = msg.key.id;
    const split2 = msg.key.participant || senderId;
    if (text === "delete" || text === "kick") {
      try {
        await sock.sendMessage(chatId, {
          delete: {
            remoteJid: chatId,
            fromMe: false,
            id,
            participant: split2,
          },
        });
      } catch (err) {
        console.error("Failed to delete message:", err);
      }
    }
    if (text === "warn" || text === "delete") {
      await sock.sendMessage(chatId, {
        text:
          "⚠️ *Antilink Warning*\n\n@" +
          senderId.split("@")[0] +
          ", posting " +
          text2 +
          " links is not allowed!",
        mentions: [senderId],
      });
    }
    if (text === "kick") {
      try {
        await sock.groupParticipantsUpdate(chatId, [senderId], "remove");
        await sock.sendMessage(chatId, {
          text: "🚫 @" + senderId.split("@")[0] + " has been removed for posting " + text2 + " links.",
          mentions: [senderId],
        });
      } catch (err) {
        console.error("Failed to kick user:", err);
        await sock.sendMessage(chatId, {
          text: "⚠️ Failed to remove user. Make sure the bot is an admin.",
        });
      }
    }
  } catch (err) {
    console.error("Error in link detection:", err);
  }
}
module.exports = {
  command: "antilink",
  aliases: ["alink", "linkblock"],
  category: "admin",
  description: "Prevent users from sending links in the group",
  usage: ".antilink <on|off|set>",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const option = args[0]?.toLowerCase();
    if (!option) {
      const value2 = await fn2(chatId, "on");
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "*🔗 ANTILINK SETUP*\n\n" +
            ("*Current Status:* " + (value2?.enabled ? "✅ Enabled" : "❌ Disabled") + "\n") +
            ("*Current Action:* " + (value2?.action || "Not set") + "\n\n") +
            "*Commands:*\n• `.antilink on` - Enable antilink\n• `.antilink off` - Disable antilink\n• `.antilink set delete` - Delete link messages\n• `.antilink set kick` - Kick users who send links\n• `.antilink set warn` - Warn users only\n\n*Protected Links:*\n• WhatsApp Groups\n• WhatsApp Channels\n• Telegram\n• All other links\n\n*Note:* Admins, Owner, and Sudo users are exempt.",
        },
        sendOptions,
      );
      return;
    }
    switch (option) {
      case "on":
        const enabled = await fn2(chatId, "on");
        if (enabled?.enabled) {
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "⚠️ *Antilink is already enabled*",
            },
            sendOptions,
          );
          return;
        }
        const value2 = await fn(chatId, "on", "delete");
        const content = {
          text: value2
            ? "✅ *Antilink enabled successfully!*\n\nDefault action: Delete messages\n\n*Exempt:* Admins, Owner, Sudo users"
            : "❌ *Failed to enable antilink*",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        break;
      case "off":
        await fn3(chatId, "on");
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ *Antilink disabled*\n\nUsers can now send links freely.",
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
              text: "❌ *Please specify an action*\n\nUsage: `.antilink set delete | kick | warn`",
            },
            sendOptions3,
          );
          return;
        }
        const lower = args[1].toLowerCase();
        if (!["delete", "kick", "warn"].includes(lower)) {
          const sendOptions3 = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "❌ *Invalid action*\n\nChoose: delete, kick, or warn",
            },
            sendOptions3,
          );
          return;
        }
        const value3 = await fn(chatId, "on", lower);
        const options = {
          delete: "Delete link messages and warn users",
          kick: "Delete messages and remove users",
          warn: "Only send warning messages",
        };
        const content2 = {
          text: value3
            ? "✅ *Antilink action set to: " +
              lower +
              "*\n\n" +
              options[lower] +
              "\n\n*Exempt:* Admins, Owner, Sudo users"
            : "❌ *Failed to set antilink action*",
        };
        const sendOptions3 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions3);
        break;
      case "status":
      case "get":
        const value4 = await fn2(chatId, "on");
        const sendOptions4 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "*🔗 ANTILINK STATUS*\n\n" +
              ("*Status:* " + (value4?.enabled ? "✅ Enabled" : "❌ Disabled") + "\n") +
              ("*Action:* " + (value4?.action || "Not set") + "\n\n") +
              "*What happens when links are detected:*\n" +
              ("" +
                (value4?.action === "delete" ? "• Message is deleted\n• User gets warning" : "")) +
              ("" +
                (value4?.action === "kick"
                  ? "• Message is deleted\n• User is removed from group"
                  : "")) +
              ((value4?.action === "warn" ? "• User gets warning\n• Message stays" : "") + "\n\n") +
              "*Exempt:* Admins, Owner, Sudo users",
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
            text: "❌ *Invalid command*\n\nUse `.antilink` to see available options.",
          },
          sendOptions5,
        );
    }
  },
  handleLinkDetection,
  setAntilink: fn,
  getAntilink: fn2,
  removeAntilink: fn3,
};
module.exports.handleLinkDetection = handleLinkDetection;
