// Powered by Mr Frank
const config = require("../config.js");
const { isButtonMode, sendButtons } = require("../utils/buttons.js");
module.exports = {
  command: "ping",
  aliases: ["p", "pong"],
  category: "general",
  description: "Check bot response time",
  usage: ".ping",
  isPrefixless: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const now = Date.now();
    const isButtonModeResult = await isButtonMode();
    if (!isButtonModeResult) {
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(
        chatId,
        {
          text: "⏳ *Pinging...*",
        },
        sendOptions,
      );
      await new Promise((resolve) => setTimeout(resolve, Math.floor(80 + Math.random() * 120)));
      const elapsed = Date.now() - now;
      const uptimeResult = process.uptime();
      const number = Math.floor(uptimeResult / 86400);
      const number2 = Math.floor((uptimeResult % 86400) / 3600);
      const number3 = Math.floor((uptimeResult % 3600) / 60);
      const number4 = Math.floor(uptimeResult % 60);
      const text = number + "d " + number2 + "h " + number3 + "m " + number4 + "s";
      await sock.sendMessage(chatId, {
        text:
          "⚡ *" +
          config.botName +
          " — Ping Result*\n\n" +
          ("> 🏓 *Latency:* `" + elapsed + "ms`\n") +
          ("> ⏱️ *Uptime:* `" + text + "`\n") +
          "> ✅ *Status:* Online & Running\n\n" +
          ("> " + config.footer),
        edit: sentMessage.key,
      });
      return;
    }
    const content = {
      text: "⏳",
      key: msg.key,
    };
    const options = {
      react: content,
    };
    await sock.sendMessage(chatId, options);
    await new Promise((resolve) => setTimeout(resolve, Math.floor(80 + Math.random() * 120)));
    const elapsed = Date.now() - now;
    const uptimeResult = process.uptime();
    const number = Math.floor(uptimeResult / 86400);
    const number2 = Math.floor((uptimeResult % 86400) / 3600);
    const number3 = Math.floor((uptimeResult % 3600) / 60);
    const number4 = Math.floor(uptimeResult % 60);
    const text = number + "d " + number2 + "h " + number3 + "m " + number4 + "s";
    await sendButtons(
      sock,
      chatId,
      {
        text:
          "⚡ *" +
          config.botName +
          " — Ping Result*\n\n" +
          ("> 🏓 *Latency:* `" + elapsed + "ms`\n") +
          ("> ⏱️ *Uptime:* `" + text + "`\n") +
          "> ✅ *Status:* Online & Running",
        footer: config.footer,
        buttons: [
          {
            name: "cta_url",
            text: "📢 Follow Channel",
            url: config.channelLink,
          },
          {
            name: "cta_url",
            text: "⭐ GitHub Repo",
            url: config.repoLink,
          },
        ],
      },
      msg,
    );
    const content2 = {
      text: "✅",
      key: msg.key,
    };
    const options2 = {
      react: content2,
    };
    await sock.sendMessage(chatId, options2);
  },
};
