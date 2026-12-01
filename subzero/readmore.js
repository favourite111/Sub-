// Powered by Mr Frank
const fromCharCodeResult = String.fromCharCode(8206);
const repeatResult = fromCharCodeResult.repeat(4001);
module.exports = {
  command: "readmore",
  aliases: ["rmadd", "readadd"],
  category: "tools",
  description: "Hide text using read more",
  usage: ".readmore text\n.readmore text1|text2",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "Usage:\n.readmore text\n.readmore text1|text2",
        },
        sendOptions,
      );
    }
    let value;
    if (trimmed.includes("|")) {
      const parts = trimmed.split("|");
      const shiftResult = parts.shift();
      const joined = parts.join("|");
      value = shiftResult + repeatResult + joined;
    } else {
      value = trimmed + repeatResult;
    }
    const content = {
      text: value,
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, content, sendOptions);
  },
};
