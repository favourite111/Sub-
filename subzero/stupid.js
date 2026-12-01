// Powered by Mr Frank
module.exports = {
  command: "stupid",
  aliases: ["stupidcard", "dumb"],
  category: "group",
  description: "Generate a stupid card for a user",
  usage: ".stupid (reply to user, mention someone, or add text)",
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
    const value2 = args && args.length > 0 ? args.join(" ") : "im+stupid";
    try {
      let value3;
      try {
        value3 = await sock.profilePictureUrl(value, "image");
      } catch (err) {
        console.error("Error fetching profile picture:", err);
        value3 = "https://telegra.ph/file/24fa902ead26340f3df2c.png";
      }
      const value4 =
        "https://api.popcat.xyz/its-so-stupid?image=" +
        encodeURIComponent(value3) +
        "&text=" +
        encodeURIComponent(value2);
      const response = await fetch(value4);
      if (!response.ok) {
        throw new Error("API responded with status: " + response.status);
      }
      const fromResult = Buffer.from(await response.arrayBuffer());
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          image: fromResult,
          caption: "*@" + value.split("@")[0] + "*",
          mentions: [value],
        },
        sendOptions,
      );
    } catch (err) {
      console.error("Stupid Command Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Sorry, I couldn't generate the stupid card. Please try again later!",
        },
        sendOptions,
      );
    }
  },
};
