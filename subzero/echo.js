// Powered by Mr Frank
module.exports = {
  command: "echo",
  aliases: [],
  category: "general",
  description: "Repeats your message a specified number of times.",
  usage: ".echo <text> <count>",
  isPrefixless: true,
  async handler(sock, key, args) {
    const remoteJid = key.key.remoteJid;
    if (args.length < 2) {
      const sendOptions = {
        quoted: key,
      };
      return await sock.sendMessage(
        remoteJid,
        {
          text: "Usage: .echo <text> <count>",
        },
        sendOptions,
      );
    }
    const number = parseInt(args[args.length - 1], 10);
    if (isNaN(number) || number <= 0) {
      const sendOptions = {
        quoted: key,
      };
      return await sock.sendMessage(
        remoteJid,
        {
          text: "Count must be a positive number.",
        },
        sendOptions,
      );
    }
    args.pop();
    const trimmed = args.join(" ").trim();
    const joined = Array(number).fill(trimmed).join("\n");
    const content = {
      text: joined,
    };
    const sendOptions = {
      quoted: key,
    };
    await sock.sendMessage(remoteJid, content, sendOptions);
  },
};
