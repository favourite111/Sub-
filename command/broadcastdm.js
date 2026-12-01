// Powered by Mr Frank
module.exports = {
  command: "broadcastdm",
  aliases: ["bcdm", "announcedm", "dmall"],
  category: "owner",
  description: "Broadcast a message to all saved DM contacts",
  usage: ".broadcastdm <message>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const content = {
        text: "*📩 BROADCAST DM*\n\n*Usage:* .broadcastdm <message>\n\n*Example:*\n.broadcastdm Hey! Check out our new features!\n\n_Sends to all contacts in the bot's contact list. Has a 1.5s delay between each to avoid ban._",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    let items = [];
    try {
      const keys = Object.keys(sock.store?.contacts || {});
      items = keys.filter((senderId) => senderId.endsWith("@s.whatsapp.net") && senderId !== sock.user?.id);
    } catch (err) {
      console.error("[BROADCASTDM] Error getting contacts:", err.message);
    }
    if (items.length === 0) {
      const content = {
        text: "❌ No contacts found in the bot's contact list.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const content = {
      text: "📩 *Broadcasting to " + items.length + " contact(s)...*\n\nThis may take a moment.",
      ...options,
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    const text = "📩 *MESSAGE*\n\n" + trimmed;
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
        console.error("[BROADCASTDM] Failed to send to " + value + ": " + err.message);
        count2++;
      }
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    const content2 = {
      text:
        "✅ *DM Broadcast Complete!*\n\n📤 Sent: " +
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
