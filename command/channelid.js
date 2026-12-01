// Powered by Mr Frank
const config = require("../config.js");
const { sendButtons } = require("../utils/buttons.js");
module.exports = {
  command: "channelid",
  aliases: ["chjid", "channeljid", "chinfo", "newsletterid", "newsletterjid"],
  category: "general",
  description: "Get full info and JID of a WhatsApp Channel",
  usage: ".channelid <url>  — leave blank to check bot channel",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const channelLink = args.join(" ").trim() || config.channelLink;
    const value =
      channelLink.match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)/i) ||
      (channelLink.match(/^[A-Za-z0-9_-]{5,}$/) ? [null, channelLink] : null);
    if (!value) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ Invalid channel link.\n\n*Usage:* .channelid https://whatsapp.com/channel/XXXXX\n\n_Leave blank to check the bot's own channel._",
        },
        sendOptions,
      );
    }
    const value2 = value[1];
    const text = "https://whatsapp.com/channel/" + value2;
    const content = {
      text: "🔍",
      key: msg.key,
    };
    const options = {
      react: content,
    };
    await sock.sendMessage(chatId, options);
    let value3 = null;
    try {
      value3 = await sock.newsletterMetadata("invite", value2);
    } catch (err) {
      console.warn("[CHANNELID] newsletterMetadata failed:", err.message);
    }
    if (value3?.id) {
      const id = value3.id;
      const options2 = value3.thread_metadata || {};
      const text2 = options2.name?.text || value3.name || "Unknown Channel";
      const text3 = options2.description?.text || value3.description || "";
      const value4 = options2.verification === "VERIFIED" || value3.verification === "VERIFIED";
      const text4 = value3.state?.type || options2.state || "Unknown";
      const value5 = text4 === "ACTIVE";
      const number = parseInt(options2.subscribers_count || value3.subscribers_count || "0", 10);
      const value6 =
        number >= 1000000
          ? (number / 1000000).toFixed(1) + "M"
          : number >= 1000
            ? (number / 1000).toFixed(1) + "K"
            : number > 0
              ? number.toLocaleString()
              : "N/A";
      const value7 = text3
        ? "\n\n📄 *Description:*\n" + text3.trim().slice(0, 250) + (text3.length > 250 ? "..." : "")
        : "";
      const value8 =
        "📢 *Channel Info*\n\n" +
        ("🔖 *Name:* " + text2 + "\n") +
        ("🟢 *Status:* " + (value5 ? "Active" : text4) + "\n") +
        ("" + (value4 ? "✅ *Verified:* Yes\n" : "❌ *Verified:* No\n")) +
        ("👥 *Followers:* " + value6 + "\n") +
        ("🆔 *JID:* `" + id + "`") +
        value7;
      await sendButtons(
        sock,
        chatId,
        {
          text: value8,
          footer: config.footer,
          buttons: [
            {
              name: "cta_copy",
              text: "📋 Copy JID",
              copy_code: id,
            },
            {
              name: "cta_url",
              text: "➕ Follow Channel",
              url: text,
            },
          ],
        },
        msg,
      );
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options3 = {
        react: content2,
      };
      return sock.sendMessage(chatId, options3);
    }
    const text2 =
      "📢 *Channel Link*\n\n" +
      ("🔑 *Invite Key:* `" + value2 + "`\n") +
      ("🔗 *Link:* " + text + "\n\n") +
      "_⚠️ Could not fetch live channel metadata — the key may be invalid or the WhatsApp API is temporarily unavailable._";
    await sendButtons(
      sock,
      chatId,
      {
        text: text2,
        footer: config.footer,
        buttons: [
          {
            name: "cta_copy",
            text: "📋 Copy Key",
            copy_code: value2,
          },
          {
            name: "cta_url",
            text: "➕ Open Channel",
            url: text,
          },
        ],
      },
      msg,
    );
    const content2 = {
      text: "⚠️",
      key: msg.key,
    };
    const options2 = {
      react: content2,
    };
    await sock.sendMessage(chatId, options2);
  },
};
