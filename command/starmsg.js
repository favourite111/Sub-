// Powered by Mr Frank
module.exports = {
  command: "star",
  aliases: ["starmsg", "unstar", "unstarmsg"],
  category: "owner",
  description: "Star or unstar a replied message",
  usage: ".star — reply to a message | .unstar — reply to a message",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const lower = (extra.rawText || "").toLowerCase();
    const flag = !lower.startsWith(".unstar");
    const message = msg.message;
    const contextInfo =
      message?.extendedTextMessage?.contextInfo ||
      message?.imageMessage?.contextInfo ||
      message?.videoMessage?.contextInfo ||
      message?.audioMessage?.contextInfo ||
      message?.documentMessage?.contextInfo ||
      message?.stickerMessage?.contextInfo ||
      message?.buttonsResponseMessage?.contextInfo ||
      null;
    if (!contextInfo?.stanzaId) {
      const content = {
        text: "*⭐ STAR MESSAGE*\n\n_Reply to any message with:_\n• `.star` — to star it\n• `.unstar` — to unstar it",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const stanzaId = contextInfo.stanzaId;
    const number = (sock.user?.id || "").split(":")[0].split("@")[0];
    const value2 = (contextInfo.participant || "").split(":")[0].split("@")[0];
    const value3 = value2 ? value2 === number : msg.key.fromMe;
    try {
      const options2 = {
        id: stanzaId,
        fromMe: value3,
      };
      const options3 = {
        messages: [options2],
        star: flag,
      };
      const options4 = {
        star: options3,
      };
      await sock.chatModify(options4, chatId);
      const content = {
        text: flag ? "⭐ *Message starred!*" : "✴️ *Message unstarred!*",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("[STARMSG] Error:", err.message);
      const content = {
        text: "❌ Failed to " + (flag ? "star" : "unstar") + " message: " + err.message,
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
