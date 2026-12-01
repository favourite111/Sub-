// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const text = "https://api.princetechn.com/api/search/playstore";
const text2 = "prince";
const footer = config.footer;
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
const callback2 = async (arg, arg2 = 3) => {
  for (let count = 0; count < arg2; count++) {
    try {
      const options = {
        apikey: text2,
        query: arg,
      };
      const options2 = {
        params: options,
        timeout: 30000,
      };
      const { data } = await axios.get(text, options2);
      if (data?.success && data?.results?.length) {
        return data.results;
      }
      throw new Error("No apps found");
    } catch (err) {
      if (count === arg2 - 1) {
        throw err;
      }
      console.log("Attempt " + (count + 1) + " failed, retrying in 3s...");
      await callback(3000);
    }
  }
  throw new Error("All attempts failed");
};
const callback3 = (number) => {
  const number2 = parseFloat(number);
  if (isNaN(number2)) {
    return "⭐ N/A";
  }
  const repeatResult = "⭐".repeat(Math.round(number2));
  return repeatResult + " (" + number + ")";
};
const callback4 = (arg, arg2 = 100) => {
  if (arg.length <= arg2) {
    return arg;
  }
  return arg.substring(0, arg2 - 3) + "...";
};
module.exports = {
  command: "playstore",
  aliases: ["ps", "appsearch", "googleplay"],
  category: "search",
  description: "Search apps on Google Play Store",
  usage: ".playstore <app name>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "📱 *Google Play Store Search*\n\nUsage: .playstore <app name>\n\nExamples:\n.playstore WhatsApp\n.playstore Spotify\n.playstore Minecraft",
        },
        sendOptions,
      );
    }
    try {
      const content = {
        text: "🔍",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const callback2Result = await callback2(trimmed);
      const sliceResult = callback2Result.slice(0, 10);
      let text3 = '📱 *Play Store Results for "' + trimmed + '"*\n\n';
      sliceResult.forEach((entry, entry2) => {
        text3 += "*" + (entry2 + 1) + ".* " + entry.name + "\n";
        text3 += "   👤 *Dev:* " + entry.developer + "\n";
        text3 += "   ⭐ *Rating:* " + callback3(entry.rating) + "\n";
        text3 += "   💰 *Price:* " + entry.price + "\n";
        text3 += "   📝 *Summary:* " + callback4(entry.summary) + "\n";
        text3 += "   🔗 *Link:* " + entry.link + "\n\n";
      });
      text3 += "📌 Reply with *1-" + sliceResult.length + "* for more details\n\n";
      text3 += "> " + footer;
      const value = Date.now() + "-" + Math.random().toString(36).substr(2, 9);
      const content2 = {
        text: text3,
      };
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, content2, sendOptions);
      const callback5 = async (messages) => {
        try {
          const quoted = messages?.messages[0];
          if (!quoted?.message) {
            return;
          }
          const text4 =
            quoted.message.extendedTextMessage?.text || quoted.message.conversation || "";
          const value2 =
            quoted.message.extendedTextMessage?.contextInfo?.stanzaId === sentMessage.key.id;
          const number = parseInt(text4.trim());
          const flag = !isNaN(number) && number >= 1 && number <= sliceResult.length;
          if (value2 && flag) {
            sock.ev.off("messages.upsert", callback5);
            const content3 = {
              text: "⏳",
              key: quoted.key,
            };
            const options2 = {
              react: content3,
            };
            await sock.sendMessage(chatId, options2);
            try {
              const value3 = sliceResult[number - 1];
              const caption =
                "📱 *" +
                value3.name +
                "*\n\n" +
                ("👤 *Developer:* " + value3.developer + "\n") +
                ("🆔 *App ID:* `" + value3.appId + "`\n") +
                ("⭐ *Rating:* " + callback3(value3.rating) + "\n") +
                ("💰 *Price:* " + value3.price + "\n\n") +
                ("📝 *Description:*\n" + value3.summary + "\n\n") +
                ("🔗 *Play Store Link:*\n" + value3.link + "\n\n") +
                ("> " + footer);
              const options3 = {
                url: value3.img,
              };
              const options4 = {
                image: options3,
                caption,
              };
              const sendOptions2 = {
                quoted,
              };
              await sock.sendMessage(chatId, options4, sendOptions2);
              const content4 = {
                text: "✅",
                key: quoted.key,
              };
              const options5 = {
                react: content4,
              };
              await sock.sendMessage(chatId, options5);
            } catch (err) {
              console.error("Detail fetch error:", err);
              const content4 = {
                text: "❌",
                key: quoted.key,
              };
              const options3 = {
                react: content4,
              };
              await sock.sendMessage(chatId, options3);
              const content5 = {
                text: "❌ Error fetching app details.\n\n> " + footer,
              };
              const sendOptions2 = {
                quoted,
              };
              await sock.sendMessage(chatId, content5, sendOptions2);
            }
          }
        } catch (err) {
          console.error("Numbered handler error:", err);
        }
      };
      sock.ev.on("messages.upsert", callback5);
      setTimeout(() => {
        sock.ev.off("messages.upsert", callback5);
      }, 120000);
    } catch (err) {
      console.error("PlayStore plugin error:", err.message);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const value = err.message.includes("timedout")
        ? "Request timeout. Please try again."
        : err.message === "No apps found"
          ? 'No apps found for "' + trimmed + '". Try a different search term.'
          : "Failed to search Play Store. Please try again.";
      const content2 = {
        text: "❌ " + value + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    }
  },
};
