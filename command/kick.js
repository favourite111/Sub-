// Powered by Mr Frank
module.exports = {
  command: "kick",
  aliases: ["remove", "fire"],
  category: "admin",
  description: "Remove user(s) from the group",
  usage: ".kick @user or reply to message",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const isBotAdmin = extra.isBotAdmin;
    if (!isBotAdmin) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Please make the bot an admin first*",
        },
        sendOptions,
      );
      return;
    }
    let items = [];
    const mentionedJid = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    if (mentionedJid && mentionedJid.length > 0) {
      items = mentionedJid;
    } else if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
      items = [msg.message.extendedTextMessage.contextInfo.participant];
    }
    if (items.length === 0) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Please mention a user or reply to their message*\n\nUsage: `.kick @user` or reply with `.kick`",
        },
        sendOptions,
      );
      return;
    }
    const text = sock.user?.id || "";
    const text2 = sock.user?.lid || "";
    const number = text.includes(":")
      ? text.split(":")[0]
      : text.includes("@")
        ? text.split("@")[0]
        : text;
    const text3 = number + "@s.whatsapp.net";
    const value2 = text2.includes(":")
      ? text2.split(":")[0]
      : text2.includes("@")
        ? text2.split("@")[0]
        : text2;
    const value3 = text2.includes("@") ? text2.split("@")[0] : text2;
    const groupMetadataResult = await sock.groupMetadata(chatId);
    const items2 = groupMetadataResult.participants || [];
    const some = items.some((senderId) => {
      const value4 = senderId.includes(":")
        ? senderId.split(":")[0]
        : senderId.includes("@")
          ? senderId.split("@")[0]
          : senderId;
      const value5 = senderId.includes("@lid") ? senderId.split("@")[0].split(":")[0] : "";
      const value22 =
        senderId === text ||
        senderId === text2 ||
        senderId === text3 ||
        value4 === number ||
        (value5 && value2 && value5 === value2);
      if (value22) {
        return true;
      }
      const someResult = items2.some((item2) => {
        const value6 = item2.phoneNumber ? item2.phoneNumber.split("@")[0] : "";
        const value7 = item2.id ? item2.id.split("@")[0] : "";
        const value8 = item2.lid ? item2.lid.split("@")[0] : "";
        const text4 = item2.id || "";
        const text5 = item2.lid || "";
        const value9 = value8.includes(":") ? value8.split(":")[0] : value8;
        const value82 =
          text4 === text ||
          text5 === text2 ||
          value9 === value2 ||
          value6 === number ||
          value7 === number ||
          item2.phoneNumber === text3 ||
          (text2 && value8 && value3 === value8);
        if (value82) {
          return (
            senderId === text4 ||
            senderId === text5 ||
            value4 === value6 ||
            value4 === value7 ||
            senderId === item2.phoneNumber ||
            (value8 && value5 && value5 === value9) ||
            (value5 && value9 && value5 === value9)
          );
        }
        return false;
      });
      return someResult;
    });
    if (some) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *I can't kick myself* 🤖",
        },
        sendOptions,
      );
      return;
    }
    try {
      await sock.groupParticipantsUpdate(chatId, items, "remove");
      const allResult = await Promise.all(
        items.map(async (senderId) => {
          return "@" + senderId.split("@")[0];
        }),
      );
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "🚫 *User" +
            (items.length > 1 ? "s" : "") +
            " Removed*\n\n" +
            allResult.join(", ") +
            " has been kicked from the group!",
          mentions: items,
        },
        sendOptions,
      );
    } catch (err) {
      console.error("Error in kick command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Failed to kick user(s)*\n\nMake sure the bot has sufficient permissions.",
        },
        sendOptions,
      );
    }
  },
};
