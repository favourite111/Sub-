// Powered by Mr Frank
async function sendHelper(sock, chatId, args, arg2) {
  try {
    if (!Array.isArray(args) || args.length === 0) {
      return;
    }
    const allResult = await Promise.all(
      args.map(async (item) => {
        const value = typeof item === "string" ? item : item.id || item.toString();
        return "@" + value.split("@")[0] + " ";
      }),
    );
    let value;
    const mapped = args.map((item) => {
      if (typeof item === "string") {
        return item;
      } else {
        return item.id || item.toString();
      }
    });
    if (arg2 && arg2.length > 0) {
      const value2 = typeof arg2 === "string" ? arg2 : arg2.id || arg2.toString();
      value = "@" + value2.split("@")[0];
      mapped.push(value2);
    } else {
      value = "System";
    }
    const value2 =
      "*『 GROUP PROMOTION 』*\n\n" +
      ("👥 *Promoted User" + (args.length > 1 ? "s" : "") + ":*\n") +
      (allResult.map((item) => "• " + item).join("\n") + "\n\n") +
      ("👑 *Promoted By:* " + value + "\n\n") +
      ("📅 *Date:* " + new Date().toLocaleString());
    const content = {
      text: value2,
      mentions: mapped,
    };
    await sock.sendMessage(chatId, content);
  } catch (err) {
    console.error("Error handling promotion event:", err);
  }
}
module.exports = {
  command: "promote",
  aliases: ["admin"],
  category: "admin",
  description: "Promote user(s) to admin",
  usage: ".promote [@user] or reply to message",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, message, args, extra) {
    const { chatId, channelInfo } = extra;
    let items = [];
    const mentionedJid = message.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    if (mentionedJid && mentionedJid.length > 0) {
      items = mentionedJid;
    } else if (message.message?.extendedTextMessage?.contextInfo?.participant) {
      items = [message.message.extendedTextMessage.contextInfo.participant];
    }
    if (items.length === 0) {
      const content = {
        text: "Please mention the user or reply to their message to promote!",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    try {
      await sock.groupParticipantsUpdate(chatId, items, "promote");
      const allResult = await Promise.all(
        items.map(async (senderId) => {
          return "@" + senderId.split("@")[0];
        }),
      );
      const id = sock.user.id;
      const number =
        "*『 GROUP PROMOTION 』*\n\n" +
        ("👥 *Promoted User" + (items.length > 1 ? "s" : "") + ":*\n") +
        (allResult.map((item) => "• " + item).join("\n") + "\n\n") +
        ("👑 *Promoted By:* @" + id.split("@")[0] + "\n\n") +
        ("📅 *Date:* " + new Date().toLocaleString());
      const content = {
        text: number,
        mentions: [...items, id],
        ...channelInfo,
      };
      await sock.sendMessage(chatId, content);
    } catch (err) {
      console.error("Error in promote command:", err);
      const content = {
        text: "Failed to promote user(s)!",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
  handlePromotionEvent: sendHelper,
};
