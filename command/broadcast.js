// Powered by Mr Frank
module.exports = {
  command: "broadcast",
  aliases: ["bc", "announce"],
  category: "owner",
  description: "Broadcast a message to all groups the bot is in",
  usage: ".broadcast <message>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const content = {
        text: "*📢 BROADCAST*\n\n*Usage:* .broadcast <message>\n\n*Example:*\n.broadcast Hello everyone! Bot will be down for maintenance at 10 PM.\n\n_Sends to all groups the bot is in. Has a 1 second delay between each group to avoid ban._",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    let items = [];
    try {
      const keys = Object.keys(sock.store?.chats || {});
      items = keys.filter((senderId) => senderId.endsWith("@g.us"));
    } catch (err) {
      console.error("[BROADCAST] Error getting groups:", err.message);
    }
    if (items.length === 0) {
      const content = {
        text: "❌ No groups found. Make sure the bot is in at least one group.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const content = {
      text: "📢 *Broadcasting to " + items.length + " group(s)...*\n\nThis may take a moment.",
      ...options,
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    const text = "📢 *BROADCAST MESSAGE*\n\n" + trimmed;
    let count = 0;
    let count2 = 0;
    for (const value of items) {
      try {
        const newsletterInfo = {
          newsletterJid: "120363319098372999@newsletter",
          newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕7",
          serverMessageId: -1,
        };
        const options3 = {
          forwardingScore: 1,
          isForwarded: true,
          forwardedNewsletterMessageInfo: newsletterInfo,
        };
        const content2 = {
          text,
          contextInfo: options3,
        };
        await sock.sendMessage(value, content2);
        count++;
      } catch (err) {
        console.error("[BROADCAST] Failed to send to " + value + ": " + err.message);
        count2++;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    const content2 = {
      text:
        "✅ *Broadcast Complete!*\n\n📤 Sent: " +
        count +
        "\n❌ Failed: " +
        count2 +
        "\n📊 Total: " +
        items.length,
      ...options,
    };
    const sendOptions2 = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, content2, sendOptions2);
  },
};
