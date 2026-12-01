// Powered by Mr Frank
module.exports = {
  command: "hack",
  aliases: ["fakehack", "prankhack"],
  category: "fun",
  description: "Simulate a hack sequence (fun prank)",
  usage: ".hack <target>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const text = args?.[0] || "target";
    try {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "*💻 Initializing hack sequence...*",
        },
        sendOptions,
      );
      await callback(1500);
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "*🔌 Establishing secure connection to the server...*",
        },
        sendOptions2,
      );
      await callback(1500);
      const sendOptions3 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "*🛡 Bypassing firewalls and security protocols...*",
        },
        sendOptions3,
      );
      await sendHelper(sock, msg, "Bypassing firewalls", 4, chatId);
      const sendOptions4 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "*🔐 Gaining access to encrypted database...*",
        },
        sendOptions4,
      );
      await callback(2000);
      const sendOptions5 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "*🔑 Cracking encryption keys...*",
        },
        sendOptions5,
      );
      await sendHelper(sock, msg, "Cracking encryption", 6, chatId);
      const sendOptions6 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "*📥 Downloading sensitive data from server...*",
        },
        sendOptions6,
      );
      await sendHelper(sock, msg, "Downloading files", 5, chatId);
      const sendOptions7 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "*🔒 Planting a backdoor for future access...*",
        },
        sendOptions7,
      );
      await callback(2500);
      const content = {
        text: '*💥 Hack complete! 🎯 Target "' + text + '" successfully compromised.*',
      };
      const sendOptions8 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions8);
      await callback(1000);
      const sendOptions9 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "*🤖 Mission accomplished. Logging off...*",
        },
        sendOptions9,
      );
    } catch (err) {
      console.error("Error in hack sequence:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "*⚠️ An error occurred during the hack sequence. Please try again later.*",
        },
        sendOptions,
      );
    }
  },
};
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
async function sendHelper(sock, quoted, arg, arg2, chatId) {
  const count = 20;
  for (let count2 = 1; count2 <= arg2; count2++) {
    const number = Math.round((count2 / arg2) * count);
    const value = "█".repeat(number) + "░".repeat(count - number);
    const content = {
      text: "*" + arg + ":* [" + value + "]",
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    await callback(1000);
  }
}
