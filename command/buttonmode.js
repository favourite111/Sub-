// Powered by Mr Frank
const { isButtonMode, setButtonMode } = require("../utils/buttons.js");
module.exports = {
  command: "buttonmode",
  aliases: ["buttons", "btnmode"],
  category: "owner",
  description: "Toggle interactive button mode on/off",
  usage: ".buttonmode on|off|status",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const option = args[0]?.toLowerCase();
    const isButtonMode2 = await isButtonMode();
    if (!option || option === "status") {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "*🔘 Button Mode*\n\n" +
            ("> *Status:* " + (isButtonMode2 ? "✅ ON" : "❌ OFF") + "\n\n") +
            "*Commands:*\n• `.buttonmode on` — Enable interactive buttons\n• `.buttonmode off` — Use plain text messages\n\n_When ON, supported commands show interactive WhatsApp buttons._",
        },
        sendOptions,
      );
    }
    if (option === "on") {
      await setButtonMode(true);
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "✅ *Button mode enabled.*\n\nCommands will now show interactive buttons.",
        },
        sendOptions,
      );
    }
    if (option === "off") {
      await setButtonMode(false);
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ *Button mode disabled.*\n\nCommands will use plain text messages.",
        },
        sendOptions,
      );
    }
    const sendOptions = {
      quoted: msg,
    };
    return sock.sendMessage(
      chatId,
      {
        text: "❌ Invalid option. Use: `.buttonmode on`, `.buttonmode off`, or `.buttonmode status`",
      },
      sendOptions,
    );
  },
};
