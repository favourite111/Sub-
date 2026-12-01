// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "ringtone",
  aliases: ["ring", "tone"],
  category: "music",
  description: "Search and download ringtones",
  usage: ".ringtone <search term>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    try {
      if (!trimmed) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "*Which ringtone do you want to search?*\nUsage: .ringtone <name>\n\nExample: .ringtone Nokia",
          },
          sendOptions,
        );
      }
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "🔍 *Searching for ringtones...*",
        },
        sendOptions,
      );
      await new Promise((resolve) => setTimeout(resolve, 10000));
      const text =
        "https://discardapi.dpdns.org/api/dl/ringtone?apikey=guru&title=" +
        encodeURIComponent(trimmed);
      const cached = await axios.get(text, {
        timeout: 30000,
      });
      if (!cached.data?.result || cached.data.result.length === 0) {
        const sendOptions2 = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ *No ringtones found!*\nTry a different search term.",
          },
          sendOptions2,
        );
      }
      const result = cached.data.result;
      const length = result.length;
      const minResult = Math.min(2, length);
      for (let count = 0; count < minResult; count++) {
        const audio = result[count].audio;
        try {
          const options = {
            url: audio,
          };
          const sendOptions2 = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              audio: options,
              mimetype: "audio/mpeg",
              fileName: trimmed + "_" + (count + 1) + ".mp3",
              contextInfo: {
                externalAdReply: {
                  title: trimmed + " Ringtone " + (count + 1),
                  body: "Ringtone " + (count + 1) + " of " + minResult,
                  mediaType: 2,
                  thumbnail: null,
                },
              },
            },
            sendOptions2,
          );
          if (count < minResult - 1) {
            await new Promise((resolve) => setTimeout(resolve, 2000));
          }
        } catch (err) {
          console.error("Failed to send ringtone " + (count + 1) + ":", err.message);
          continue;
        }
      }
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "✅ *Sent " +
            minResult +
            " ringtones!*\n\n" +
            (length > minResult
              ? "📊 *" +
                (length - minResult) +
                " more available*\nUse the same command again for different results."
              : ""),
        },
        sendOptions2,
      );
    } catch (err) {
      console.error("Ringtone Command Error:", err);
      let text = "❌ *Search failed!*\n\n";
      if (err.code === "ETIMEDOUT" || err.code === "ECONNABORTED") {
        text += "*Reason:* Connection timeout\nThe API took too long to respond.";
      } else if (err.response) {
        text += "*Status:* " + err.response.status + "\n*Error:* " + err.response.statusText;
      } else {
        text += "*Error:* " + err.message;
      }
      text += "\n\nPlease try again later.";
      const content = {
        text,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
