// Powered by Mr Frank
const { addSudo, removeSudo, getSudoList } = require("../utils/index.js");
const isOwner = require("../utils/isOwner.js");
const { cleanJid } = require("../utils/isOwner.js");
function fn(message, args) {
  if (message.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]) {
    return message.message.extendedTextMessage.contextInfo.mentionedJid[0];
  }
  if (message.message?.extendedTextMessage?.contextInfo?.quotedMessage) {
    return message.message.extendedTextMessage.contextInfo.participant;
  }
  const joined = args.join(" ");
  const matchResult = joined.match(/\b(\d{7,15})\b/);
  if (matchResult) {
    return matchResult[1] + "@s.whatsapp.net";
  }
  return null;
}
module.exports = {
  command: "sudo",
  aliases: [],
  category: "owner",
  description: "Add or remove sudo users or list them",
  usage: ".sudo add|del|list <@user|number>",
  strictOwnerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const config = extra.config;
    const remoteJid = msg.key.participant || msg.key.remoteJid;
    const endsWith = chatId.endsWith("@g.us");
    const senderIsOwnerOrSudo = msg.key.fromMe || extra.senderIsOwnerOrSudo;
    const lower = (args[0] || "").toLowerCase();
    if (!lower || !["add", "del", "remove", "list"].includes(lower)) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "╭━━━〔 *SUDO MANAGER* 〕━━━┈\n┃\n┃ 📝 *Usage:*\n┃ ▢ .sudo add <@tag/reply/num>\n┃ ▢ .sudo del <@tag/reply/num>\n┃ ▢ .sudo list\n┃\n╰━━━━━━━━━━━━━━━━━━┈",
        },
        sendOptions,
      );
      return;
    }
    if (lower === "list") {
      const getSudoListResult = await getSudoList();
      if (getSudoListResult.length === 0) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ No sudo users found.",
          },
          sendOptions,
        );
        return;
      }
      const joined = getSudoListResult
        .map((item, item2) => "┃ " + (item2 + 1) + ". @" + cleanJid(item))
        .join("\n");
      const content = {
        text: "╭━━〔 *SUDO USERS* 〕━━┈\n┃\n" + joined + "\n┃\n╰━━━━━━━━━━━━━━━┈",
        mentions: getSudoListResult,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    if (!senderIsOwnerOrSudo) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Access Denied:* Only the Main Owner can manage Sudo privileges.",
        },
        sendOptions,
      );
      return;
    }
    const includes = fn(msg, args.slice(1));
    if (!includes) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Please mention a user, reply to a message, or provide a number.",
        },
        sendOptions,
      );
      return;
    }
    let cleanJidResult = cleanJid(includes);
    if (includes.includes("@lid") && endsWith) {
      try {
        const groupMetadataResult = await sock.groupMetadata(chatId);
        const found = groupMetadataResult.participants.find(
          (item) => item.lid === includes || item.id === includes,
        );
        if (found && found.id && !found.id.includes("@lid")) {
          cleanJidResult = cleanJid(found.id);
        }
      } catch (err) {}
    }
    if (lower === "add") {
      const addSudo2 = await addSudo(includes);
      const content = {
        text: addSudo2
          ? "✅ *Success:* @" + cleanJidResult + " has been granted Sudo privileges."
          : "❌ *Error:* Failed to add sudo.",
        mentions: [includes],
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    if (lower === "del" || lower === "remove") {
      const cleanJidResult2 = cleanJid(config.ownerNumber);
      if (cleanJidResult === cleanJidResult2) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ *Action Denied:* Cannot remove the Main Owner.",
          },
          sendOptions,
        );
        return;
      }
      const removeSudo2 = await removeSudo(includes);
      const content = {
        text: removeSudo2
          ? "✅ *Success:* Sudo privileges revoked from @" + cleanJidResult + "."
          : "❌ *Error:* Failed to remove sudo.",
        mentions: [includes],
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
