// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const text = "https://api.princetechn.com/api/search/googleimage";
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
      throw new Error("No images found");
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
const callback3 = (arg, arg2) => {
  if (arg < 1) {
    return 1;
  }
  if (arg > arg2) {
    return arg2;
  }
  if (arg > 10) {
    return 10;
  }
  return arg;
};
module.exports = {
  command: "image",
  aliases: ["img", "googleimage", "gimage", "pic"],
  category: "search",
  description: "Search images from Google",
  usage: ".image <search query>",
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
          text: "🖼️ *Google Image Search*\n\nUsage: .image <search query>\n\nExamples:\n.image Cute Cat\n.image Mountain Landscape\n.image Pizza",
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
      const length = callback2Result.length;
      const value =
        "🖼️ *Google Image Search*\n\n" +
        ("📝 *Query:* " + trimmed + "\n") +
        ("📊 *Found:* " + length + " images\n\n") +
        ("📌 Reply with a number (1-" + Math.min(10, length) + ") to get that many images\n") +
        "(Max 10 images per request)\n\n" +
        ("> " + footer);
      const value2 = Date.now() + "-" + Math.random().toString(36).substr(2, 9);
      const content2 = {
        text: value,
      };
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, content2, sendOptions);
      const callback4 = async (messages) => {
        try {
          const quoted = messages?.messages[0];
          if (!quoted?.message) {
            return;
          }
          const text3 =
            quoted.message.extendedTextMessage?.text || quoted.message.conversation || "";
          const value3 =
            quoted.message.extendedTextMessage?.contextInfo?.stanzaId === sentMessage.key.id;
          const number = parseInt(text3.trim());
          const flag = !isNaN(number) && number >= 1;
          if (value3 && flag) {
            sock.ev.off("messages.upsert", callback4);
            const content3 = {
              text: "⏳",
              key: quoted.key,
            };
            const options2 = {
              react: content3,
            };
            await sock.sendMessage(chatId, options2);
            try {
              const callback3Result = callback3(number, length);
              const sliceResult = callback2Result.slice(0, callback3Result);
              let count = 0;
              let count2 = 0;
              for (let count3 = 0; count3 < sliceResult.length; count3++) {
                try {
                  const value4 = sliceResult[count3];
                  const cached = await axios.get(value4, {
                    responseType: "arraybuffer",
                    headers: {
                      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                    },
                    timeout: 15000,
                    maxContentLength: 10485760,
                  });
                  const fromResult = Buffer.from(cached.data);
                  const sendOptions2 = {
                    quoted,
                  };
                  await sock.sendMessage(
                    chatId,
                    {
                      image: fromResult,
                      caption:
                        "🖼️ *" +
                        trimmed +
                        "*\n📸 Image " +
                        (count3 + 1) +
                        "/" +
                        callback3Result +
                        "\n\n> " +
                        footer,
                    },
                    sendOptions2,
                  );
                  count++;
                  if (count3 < sliceResult.length - 1) {
                    await callback(1000);
                  }
                } catch (err) {
                  console.error("Failed to send image " + (count3 + 1) + ":", err.message);
                  count2++;
                }
              }
              const value4 =
                "✅ *Download Complete*\n\n📊 *Summary:*\n" +
                ("• Requested: " + callback3Result + "\n") +
                ("• Sent: " + count + "\n") +
                ("• Failed: " + count2 + "\n\n") +
                ("> " + footer);
              const content4 = {
                text: value4,
              };
              const sendOptions2 = {
                quoted,
              };
              await sock.sendMessage(chatId, content4, sendOptions2);
              const content5 = {
                text: "✅",
                key: quoted.key,
              };
              const options3 = {
                react: content5,
              };
              await sock.sendMessage(chatId, options3);
            } catch (err) {
              console.error("Image send error:", err);
              const content4 = {
                text: "❌",
                key: quoted.key,
              };
              const options3 = {
                react: content4,
              };
              await sock.sendMessage(chatId, options3);
              const content5 = {
                text:
                  "❌ Error sending images: " +
                  (err.message || "Unknown error") +
                  "\n\n> " +
                  footer,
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
      sock.ev.on("messages.upsert", callback4);
      setTimeout(() => {
        sock.ev.off("messages.upsert", callback4);
      }, 120000);
    } catch (err) {
      console.error("Image search plugin error:", err.message);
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
        : err.message === "No images found"
          ? 'No images found for "' + trimmed + '". Try a different search term.'
          : "Failed to search images. Please try again.";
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
