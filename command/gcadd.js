// Powered by Mr Frank
module.exports = {
  command: "add",
  aliases: ["invite", "gcadd", "addgc"],
  category: "admin",
  description: "Add a user to the group",
  usage: ".add <number> or reply to vcard/message",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, message, args, extra) {
    const { chatId, channelInfo } = extra;
    let startsWith = null;
    if (message.message?.extendedTextMessage?.contextInfo?.quotedMessage) {
      const quotedMessage = message.message.extendedTextMessage.contextInfo.quotedMessage;
      const participant = message.message.extendedTextMessage.contextInfo.participant;
      if (quotedMessage.contactMessage) {
        const vcard = quotedMessage.contactMessage.vcard;
        const matchResult = vcard.match(/waid=(\d+)/);
        if (matchResult) {
          startsWith = matchResult[1];
        } else {
          const matchResult2 = vcard.match(/TEL.*?:(\+?\d+)/);
          if (matchResult2) {
            startsWith = matchResult2[1].replace(/\D/g, "");
          }
        }
      } else if (quotedMessage.conversation || quotedMessage.extendedTextMessage?.text) {
        const text = quotedMessage.conversation || quotedMessage.extendedTextMessage.text;
        const matchResult = text.match(/(\+?\d{10,15})/);
        if (matchResult) {
          startsWith = matchResult[1].replace(/\D/g, "");
        }
      } else if (participant) {
        startsWith = participant.split("@")[0];
      }
    }
    if (!startsWith && args.length > 0) {
      const joined = args.join(" ");
      const replaced = joined.replace(/[^\d+]/g, "");
      startsWith = replaced.replace(/^\+/, "");
    }
    if (!startsWith) {
      const content = {
        text: "❌ *Please provide a number to add!*\n\n*Usage:*\n• `.add 923051234567`\n• `.add +923051234567`\n• `.add 92 305 1234567`\n• Reply to a vcard with `.add`\n• Reply to a message with `.add`",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    if (
      !startsWith.startsWith("1") &&
      !startsWith.startsWith("2") &&
      !startsWith.startsWith("3") &&
      !startsWith.startsWith("4") &&
      !startsWith.startsWith("5") &&
      !startsWith.startsWith("6") &&
      !startsWith.startsWith("7") &&
      !startsWith.startsWith("8") &&
      !startsWith.startsWith("9")
    ) {
      const content = {
        text: "❌ *Invalid number format!*\n\nPlease include the country code.\nExample: 923051234567",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const text = startsWith + "@s.whatsapp.net";
    try {
      const groupMetadataResult = await sock.groupMetadata(chatId);
      const mapped = groupMetadataResult.participants.map((item) => item.id);
      if (mapped.includes(text)) {
        const content = {
          text: "⚠️ *User is already in the group!*\n\n" + startsWith,
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      const groupParticipantsUpdateResult = await sock.groupParticipantsUpdate(
        chatId,
        [text],
        "add",
      );
      if (groupParticipantsUpdateResult[0].status === "200") {
        const content = {
          text: "✅ *Successfully added!*\n\n@" + startsWith,
          mentions: [text],
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      } else if (groupParticipantsUpdateResult[0].status === "403") {
        const content = {
          text: "❌ *Failed to add user!*\n\n*Reason:* User has privacy settings that prevent being added to groups.\n\n*Solution:* Send them the group invite link.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      } else if (groupParticipantsUpdateResult[0].status === "408") {
        const content = {
          text: "⚠️ *Invite sent!*\n\nUser needs to accept the invitation to join.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      } else {
        const content = {
          text:
            "❌ *Failed to add user!*\n\n*Status:* " +
            groupParticipantsUpdateResult[0].status +
            "\n\nThe user may have blocked the bot or changed their privacy settings.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
    } catch (err) {
      console.error("Add command error:", err);
      const content = {
        text: "❌ *Error adding user!*\n\n" + err.message,
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
