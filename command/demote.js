// Powered by Mr Frank
async function sendHelper(sock, chatId, args, arg2) {
  try {
    if (!Array.isArray(args) || args.length === 0) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const allResult = await Promise.all(
      args.map(async (item) => {
        const value = typeof item === "string" ? item : item.id || item.toString();
        return "@" + value.split("@")[0];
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
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const value2 =
      "*『 GROUP DEMOTION 』*\n\n" +
      ("👤 *Demoted User" + (args.length > 1 ? "s" : "") + ":*\n") +
      (allResult.map((item) => "• " + item).join("\n") + "\n\n") +
      ("👑 *Demoted By:* " + value + "\n\n") +
      ("📅 *Date:* " + new Date().toLocaleString());
    const content = {
      text: value2,
      mentions: mapped,
    };
    await sock.sendMessage(chatId, content);
  } catch (err) {
    console.error("Error handling demotion event:", err);
    if (err.data === 429) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
}
module.exports = {
  command: "demote",
  aliases: ["dmt", "removeadmin"],
  category: "admin",
  description: "Demote user(s) from admin to member",
  usage: ".demote @user or reply to message",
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
          text: "❌ *Please mention a user or reply to their message*\n\nUsage: `.demote @user` or reply with `.demote`",
        },
        sendOptions,
      );
      return;
    }
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await sock.groupParticipantsUpdate(chatId, items, "demote");
      const allResult = await Promise.all(
        items.map(async (senderId) => {
          return "@" + senderId.split("@")[0];
        }),
      );
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const number =
        "*『 GROUP DEMOTION 』*\n\n" +
        ("👤 *Demoted User" + (items.length > 1 ? "s" : "") + ":*\n") +
        (allResult.map((item) => "• " + item).join("\n") + "\n\n") +
        ("👑 *Demoted By:* @" +
          (msg.key.participant
            ? msg.key.participant.split("@")[0]
            : msg.key.remoteJid.split("@")[0]) +
          "\n\n") +
        ("📅 *Date:* " + new Date().toLocaleString());
      const content = {
        text: number,
        mentions: [...items, msg.key.participant || msg.key.remoteJid],
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error in demote command:", err);
      if (err.data === 429) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        try {
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "❌ *Rate limit reached*\n\nPlease try again in a few seconds.",
            },
            sendOptions,
          );
        } catch (err2) {
          console.error("Error sending retry message:", err2);
        }
      } else {
        try {
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "❌ *Failed to demote user(s)*\n\nMake sure the bot has sufficient permissions.",
            },
            sendOptions,
          );
        } catch (err2) {
          console.error("Error sending error message:", err2);
        }
      }
    }
  },
  handleDemotionEvent: sendHelper,
};
