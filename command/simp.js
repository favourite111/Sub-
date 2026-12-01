// Powered by Mr Frank
module.exports = {
  command: "simp",
  aliases: ["simpcard"],
  category: "group",
  description: "Generate a simp card for a user",
  usage: ".simp (reply to user or mention someone)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = msg.key.participant || msg.key.remoteJid;
    const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const mentionedJid = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    const value = quotedMessage
      ? quotedMessage.sender
      : mentionedJid && mentionedJid[0]
        ? mentionedJid[0]
        : remoteJid;
    try {
      let value2;
      try {
        value2 = await sock.profilePictureUrl(value, "image");
      } catch (err) {
        console.error("Error fetching profile picture:", err);
        value2 = "https://telegra.ph/file/24fa902ead26340f3df2c.png";
      }
      const text =
        "https://some-random-api.com/canvas/misc/simpcard?avatar=" + encodeURIComponent(value2);
      const response = await fetch(text);
      if (!response.ok) {
        throw new Error("API responded with status: " + response.status);
      }
      const fromResult = Buffer.from(await response.arrayBuffer());
      const options = {
        image: fromResult,
        caption: "*your religion is simping*",
        contextInfo: {},
      };
      options.contextInfo.forwardingScore = 1;
      options.contextInfo.isForwarded = true;
      options.contextInfo.forwardedNewsletterMessageInfo = {};
      options.contextInfo.forwardedNewsletterMessageInfo.newsletterJid =
        "120363319098372999@newsletter";
      options.contextInfo.forwardedNewsletterMessageInfo.newsletterName = "MEGA MD";
      options.contextInfo.forwardedNewsletterMessageInfo.serverMessageId = -1;
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options, sendOptions);
    } catch (err) {
      console.error("Simp Command Error:", err);
      const content = {
        text: "❌ Sorry, I couldn't generate the simp card. Please try again later!",
        contextInfo: {},
      };
      content.contextInfo.forwardingScore = 1;
      content.contextInfo.isForwarded = true;
      content.contextInfo.forwardedNewsletterMessageInfo = {};
      content.contextInfo.forwardedNewsletterMessageInfo.newsletterJid =
        "120363319098372999@newsletter";
      content.contextInfo.forwardedNewsletterMessageInfo.newsletterName = "MEGA MD";
      content.contextInfo.forwardedNewsletterMessageInfo.serverMessageId = -1;
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
