// Powered by Mr Frank
module.exports = {
  command: "translate",
  aliases: ["trt"],
  category: "tools",
  description: "Translate text to the specified language.",
  usage: ".translate <text> <lang> or reply to a message with .translate <lang>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      await sock.presenceSubscribe(chatId);
      await sock.sendPresenceUpdate("composing", chatId);
      let text = "";
      let text2 = "";
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (quotedMessage) {
        text =
          quotedMessage.conversation ||
          quotedMessage.extendedTextMessage?.text ||
          quotedMessage.imageMessage?.caption ||
          quotedMessage.videoMessage?.caption ||
          "";
        text2 = args[0]?.trim();
      } else {
        if (args.length < 2) {
          const sendOptions = {
            text: "*TRANSLATOR*\n\nUsage:\n1. Reply to a message with: .translate <lang> or .trt <lang>\n2. Or type: .translate <text> <lang> or .trt <text> <lang>\n\nExample:\n.translate hello fr\n.trt hello fr\n\nLanguage codes:\nfr - French\nes - Spanish\nde - German\nit - Italian\npt - Portuguese\nru - Russian\nja - Japanese\nko - Korean\nzh - Chinese\nar - Arabic\nhi - Hindi",
            quoted: msg,
          };
          return await sock.sendMessage(chatId, sendOptions);
        }
        text2 = args.pop();
        text = args.join(" ");
      }
      if (!text) {
        const sendOptions = {
          text: "No text found to translate. Please provide text or reply to a message.",
          quoted: msg,
        };
        return await sock.sendMessage(chatId, sendOptions);
      }
      let value = null;
      try {
        const response = await fetch(
          "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=" +
            text2 +
            "&dt=t&q=" +
            encodeURIComponent(text),
        );
        if (response.ok) {
          const jsonResult = await response.json();
          if (jsonResult && jsonResult[0] && jsonResult[0][0] && jsonResult[0][0][0]) {
            value = jsonResult[0][0][0];
          }
        }
      } catch (err) {}
      if (!value) {
        try {
          const response = await fetch(
            "https://api.mymemory.translated.net/get?q=" +
              encodeURIComponent(text) +
              "&langpair=auto|" +
              text2,
          );
          if (response.ok) {
            const jsonResult = await response.json();
            if (jsonResult && jsonResult.responseData && jsonResult.responseData.translatedText) {
              value = jsonResult.responseData.translatedText;
            }
          }
        } catch (err) {}
      }
      if (!value) {
        try {
          const response = await fetch(
            "https://api.dreaded.site/api/translate?text=" +
              encodeURIComponent(text) +
              "&lang=" +
              text2,
          );
          if (response.ok) {
            const jsonResult = await response.json();
            if (jsonResult && jsonResult.translated) {
              value = jsonResult.translated;
            }
          }
        } catch (err) {}
      }
      if (!value) {
        throw new Error("All translation APIs failed");
      }
      const content = {
        text: "" + value,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("❌ Error in translate command:", err);
      const sendOptions = {
        text: "❌ Failed to translate text. Please try again later.\n\nUsage:\n1. Reply to a message with: .translate <lang> or .trt <lang>\n2. Or type: .translate <text> <lang> or .trt <text> <lang>",
        quoted: msg,
      };
      await sock.sendMessage(chatId, sendOptions);
    }
  },
};
