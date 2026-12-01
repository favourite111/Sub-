// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
module.exports = {
  command: "delete",
  aliases: ["del", "remove"],
  category: "admin",
  description: "Delete recent messages from group or specific user",
  usage: ".delete <count> [@user] or reply with .delete",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = extra.senderId || msg.key.participant || msg.key.remoteJid;
    const isBotAdmin = extra.isBotAdmin;
    if (!isBotAdmin) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *I need to be an admin to delete messages*",
        },
        sendOptions,
      );
      return;
    }
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || "";
    const parts = text.trim().split(/\s+/);
    let number = null;
    if (parts.length > 1) {
      const number2 = parseInt(parts[1], 10);
      if (!isNaN(number2) && number2 > 0) {
        number = Math.min(number2, 50);
      }
    }
    const options = msg.message?.extendedTextMessage?.contextInfo || {};
    const participant = options.participant || null;
    const value =
      Array.isArray(options.mentionedJid) && options.mentionedJid.length > 0
        ? options.mentionedJid[0]
        : null;
    if (number === null && participant) {
      number = 1;
    } else if (number === null && !participant && !value) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Please specify the number of messages to delete*\n\n*Usage:*\n• `.del 5` - Delete last 5 messages from group\n• `.del 3 @user` - Delete last 3 messages from @user\n• `.del 2` (reply to message) - Delete last 2 messages from replied user",
        },
        sendOptions,
      );
      return;
    } else if (number === null && value) {
      number = 1;
    }
    let value2 = null;
    let value3 = null;
    let flag = false;
    if (participant && options.stanzaId) {
      value2 = participant;
      value3 = options.stanzaId;
    } else if (value) {
      value2 = value;
    } else {
      flag = true;
    }
    const value4 = Array.isArray(lightweightStore.messages[chatId])
      ? lightweightStore.messages[chatId]
      : [];
    const items = [];
    const seen = new Set();
    if (flag) {
      for (let value5 = value4.length - 1; value5 >= 0 && items.length < Number(number); value5--) {
        const value6 = value4[value5];
        if (!seen.has(value6.key.id)) {
          if (
            !value6.message?.protocolMessage &&
            !value6.key.fromMe &&
            value6.key.id !== msg.key.id
          ) {
            items.push(value6);
            seen.add(value6.key.id);
          }
        }
      }
    } else {
      if (value3) {
        const found = value4.find(
          (item) =>
            item.key.id === value3 && (item.key.participant || item.key.remoteJid) === value2,
        );
        if (found) {
          items.push(found);
          seen.add(found.key.id);
        } else {
          try {
            await sock.sendMessage(chatId, {
              delete: {
                remoteJid: chatId,
                fromMe: false,
                id: value3,
                participant,
              },
            });
            number = String(Math.max(0, Number(number) - 1));
          } catch (err) {}
        }
      }
      for (let value5 = value4.length - 1; value5 >= 0 && items.length < Number(number); value5--) {
        const value6 = value4[value5];
        const remoteJid2 = value6.key.participant || value6.key.remoteJid;
        if (remoteJid2 === value2 && !seen.has(value6.key.id)) {
          if (!value6.message?.protocolMessage) {
            items.push(value6);
            seen.add(value6.key.id);
          }
        }
      }
    }
    if (items.length === 0) {
      const value5 = flag
        ? "❌ *No recent messages found in the group to delete*"
        : "❌ *No recent messages found for the target user*";
      const content = {
        text: value5,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    for (const key of items) {
      try {
        const value5 = flag
          ? key.key.participant || key.key.remoteJid
          : key.key.participant || value2;
        await sock.sendMessage(chatId, {
          delete: {
            remoteJid: chatId,
            fromMe: false,
            id: key.key.id,
            participant: value5,
          },
        });
        await new Promise((resolve) => setTimeout(resolve, 300));
      } catch (err) {
        console.error("Error deleting message:", err);
      }
    }
  },
};
