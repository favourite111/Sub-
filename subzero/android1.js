// Powered by Mr Frank
import { createRequire } from "module";
const require = createRequire(import.meta.url);
// api-qasim ships CJS behind an ESM wrapper ("export * from ./index.js"),
// which never re-exports `default` — load the CJS entry explicitly.
const api_qasim = require("api-qasim");
const api_qasim2 = api_qasim;
import axios from "axios";
export default {
  command: "apkdl",
  aliases: ["apk", "an1apk", "appdl", "app"],
  category: "download",
  description: "Search APKs and download by reply",
  usage: ".apkdl <apk_name>",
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
            text: "*Please provide an APK name.*\nExample: .apkdl Telegram",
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
          text: "🔎 Searching for APKs...",
        },
        sendOptions,
      );
      const apksearchResult = await api_qasim2.apksearch(trimmed);
      if (
        !apksearchResult?.data ||
        !Array.isArray(apksearchResult.data) ||
        apksearchResult.data.length === 0
      ) {
        const sendOptions2 = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ No APKs found.",
          },
          sendOptions2,
        );
      }
      const data = apksearchResult.data;
      const thumb = data[0];
      let text = "📱 *APK Search Results for:* *" + trimmed + "*\n\n";
      text += "↩️ *Reply with a number to download*\n\n";
      data.forEach((entry, entry2) => {
        text +=
          "*" +
          (entry2 + 1) +
          ".* " +
          entry.judul +
          "\n" +
          ("👨‍💻 Developer: " + entry.dev + "\n") +
          ("⭐ Rating: " + entry.rating + "\n") +
          ("🔗 " + entry.link + "\n\n");
      });
      const options = {
        url: thumb.thumb,
      };
      const options2 = {
        image: options,
        caption: text,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, options2, sendOptions2);
      const setTimeoutResult = setTimeout(async () => {
        sock.ev.off("messages.upsert", callback);
        const sendOptions3 = {
          quoted: sentMessage,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "⏱ APK selection expired. Please search again.",
          },
          sendOptions3,
        );
      }, 300000);
      const callback = async ({ messages }) => {
        const message = messages[0];
        if (!message?.message || message.key.remoteJid !== chatId) {
          return;
        }
        const contextInfo = message.message?.extendedTextMessage?.contextInfo;
        if (!contextInfo?.stanzaId || contextInfo.stanzaId !== sentMessage.key.id) {
          return;
        }
        const text2 =
          message.message.conversation || message.message.extendedTextMessage?.text || "";
        const number = parseInt(text2.trim(), 10);
        if (isNaN(number) || number < 1 || number > data.length) {
          const content = {
            text: "❌ Invalid choice. Pick 1-" + data.length + ".",
          };
          const sendOptions3 = {
            quoted: message,
          };
          return await sock.sendMessage(chatId, content, sendOptions3);
        }
        clearTimeout(setTimeoutResult);
        sock.ev.off("messages.upsert", callback);
        const value = data[number - 1];
        const content = {
          text: "⬇️ Downloading *" + value.judul + "*...\n⏱ Please wait...",
        };
        const sendOptions3 = {
          quoted: message,
        };
        await sock.sendMessage(chatId, content, sendOptions3);
        const text3 =
          "https://discardapi.dpdns.org/api/apk/dl/android1?apikey=guru&url=" +
          encodeURIComponent(value.link);
        const cached = await axios.get(text3);
        const result = cached.data?.result;
        if (!result?.url) {
          const sendOptions4 = {
            quoted: message,
          };
          return await sock.sendMessage(
            chatId,
            {
              text: "❌ Failed to get APK download link.",
            },
            sendOptions4,
          );
        }
        const replaced = result.name.replace(/[^\w.-]/g, "_");
        const caption =
          "📦 *APK Downloaded*\n\n" +
          ("📛 Name: " + result.name + "\n") +
          ("⭐ Rating: " + result.rating + "\n") +
          ("📦 Size: " + result.size + "\n") +
          ("📱 Android: " + result.requirement + "\n") +
          ("🧒 Age: " + result.rated + "\n") +
          ("📅 Published: " + result.published + "\n\n") +
          ("📝 Description:\n" + result.description);
        const options3 = {
          url: result.url,
        };
        const options4 = {
          document: options3,
          fileName: replaced + ".apk",
          mimetype: "application/vnd.android.package-archive",
          caption,
        };
        const sendOptions4 = {
          quoted: message,
        };
        await sock.sendMessage(chatId, options4, sendOptions4);
      };
      sock.ev.on("messages.upsert", callback);
    } catch (err) {
      console.error("❌ Android Plugin Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to process APK request.",
        },
        sendOptions,
      );
    }
  },
};
