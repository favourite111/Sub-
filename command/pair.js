// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "pair",
  aliases: ["paircode", "session", "getsession", "sessionid"],
  category: "general",
  description: "Get session id for SubZero MD",
  usage: ".pair 263xxz",
  async handler(sock, quoted, args, extra) {
    const { chatId } = extra;
    const newsletterInfo = {
      newsletterJid: "120363404082008434@newsletter",
      newsletterName: "SUBZERO MD",
      serverMessageId: -1,
    };
    const options2 = {
      forwardingScore: 1,
      isForwarded: true,
      forwardedNewsletterMessageInfo: newsletterInfo,
    };
    const options22 = options2;
    const trimmed = args.join("").trim();
    if (!trimmed) {
      const content = {
        text: "❌ *Missing Number*\nExample: .pair 263***",
        contextInfo: options22,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const cleanNumber = trimmed.replace(/[^0-9]/g, "");
    if (cleanNumber.length < 10 || cleanNumber.length > 15) {
      const content = {
        text: "❌ *Invalid Format*\nPlease provide the number with country code but without + or spaces.",
        contextInfo: options22,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const content = {
      text: "⚡ *Requesting code from server...*",
      contextInfo: options22,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    try {
      const cached = await axios.get(
        "https://sessions.subzero.gleeze.com/pair?number=" + cleanNumber,
        {
          timeout: 60000,
        },
      );
      if (cached.data && cached.data.code) {
        const code = cached.data.code;
        if (code.includes("Unavailable") || code.includes("Error")) {
          throw new Error("Server is busy");
        }
        const text =
          "✅ *SubZero MD PAIRING CODE*\n\n" +
          ("Code: *" + code + "*\n\n") +
          "*How to use:*\n1. Open WhatsApp Settings\n2. Tap 'Linked Devices'\n3. Tap 'Link a Device'\n4. Select 'Link with phone number instead'\n5. Enter the code above.";
        const content2 = {
          text,
          contextInfo: options22,
        };
        const sendOptions2 = {
          quoted,
        };
        await sock.sendMessage(chatId, content2, sendOptions2);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      console.error("Pairing Plugin Error:", err.message);
      let text = "❌ *Pairing Failed*\nReason: ";
      if (err.code === "ECONNABORTED") {
        text += "Server timeout. Please try again in 1 minute.";
      } else if (err.response?.status === 400) {
        text += "Invalid phone number format.";
      } else {
        text += "The server is currently offline or busy. Try again later.";
      }
      const content2 = {
        text,
        contextInfo: options22,
      };
      const sendOptions2 = {
        quoted,
      };
      await sock.sendMessage(chatId, content2, sendOptions2);
    }
  },
};
