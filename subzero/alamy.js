// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "alamy",
  aliases: ["alamydl", "alamydownload"],
  category: "download",
  description: "Download image or video from Alamy URL",
  usage: ".alamy <Alamy URL>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const value = args?.[0]?.trim();
    if (!value) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "❌ Please provide an Alamy URL.\nExample: .alamy https://www.alamy.com/video/beautiful-lake...",
        },
        sendOptions,
      );
    }
    try {
      const text =
        "https://discardapi.dpdns.org/api/dl/alamy?apikey=guru&url=" + encodeURIComponent(value);
      const { data } = await axios.get(text, {
        timeout: 10000,
      });
      if (!data?.status || !data.result?.length) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to fetch media from the provided Alamy URL.",
          },
          sendOptions,
        );
      }
      const callback = (startsWith) => startsWith && startsWith.startsWith("http");
      let flag = false;
      for (const value2 of data.result) {
        if (callback(value2.video)) {
          const options = {
            url: value2.video,
          };
          const options2 = {
            video: options,
            caption: "🎬 *Alamy Video*",
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options2, sendOptions);
          flag = true;
        }
        if (callback(value2.image)) {
          const options = {
            url: value2.image,
          };
          const options2 = {
            image: options,
            caption: "🖼️ *Alamy Image*",
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options2, sendOptions);
          flag = true;
        }
      }
      if (!flag) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ No valid media found in the Alamy URL.",
          },
          sendOptions,
        );
      }
    } catch (err) {
      console.error("Alamy download plugin error:", err);
      if (err.code === "ECONNABORTED") {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ Request timed out. The API may be slow or unreachable.",
          },
          sendOptions,
        );
      } else {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to download media from Alamy URL.",
          },
          sendOptions,
        );
      }
    }
  },
};
