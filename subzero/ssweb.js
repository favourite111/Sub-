// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const text = "https://api.princetechn.com/api/tools/ssweb";
const text2 = "prince";
const footer = config.footer;
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
const callback2 = (arg) => {
  try {
    new URL(arg);
    return true;
  } catch {
    return false;
  }
};
const callback3 = (startsWith) => {
  if (!startsWith.startsWith("http://") && !startsWith.startsWith("https://")) {
    return "https://" + startsWith;
  }
  return startsWith;
};
const callback4 = async (arg, arg2 = 3) => {
  for (let count = 0; count < arg2; count++) {
    try {
      const options = {
        apikey: text2,
        url: arg,
      };
      const cached = await axios.get(text, {
        params: options,
        responseType: "arraybuffer",
        timeout: 30000,
        maxContentLength: 10485760,
      });
      const startsWith = cached.headers["content-type"];
      if (!startsWith?.startsWith("image/")) {
        throw new Error("API did not return an image");
      }
      return Buffer.from(cached.data);
    } catch (err) {
      if (count === arg2 - 1) {
        throw err;
      }
      console.log("Screenshot attempt " + (count + 1) + " failed, retrying in 3s...");
      await callback(3000);
    }
  }
  throw new Error("All screenshot attempts failed");
};
module.exports = {
  command: "ssweb",
  aliases: ["screenshot", "webscreenshot", "capture", "webss"],
  category: "tools",
  description: "Take a screenshot of any website",
  usage: ".ssweb <url>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    let trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "📸 *Website Screenshot Tool*\n\nUsage: .ssweb <url>\n\nExamples:\n.ssweb https://github.com\n.ssweb google.com\n.ssweb example.com/page",
        },
        sendOptions,
      );
    }
    trimmed = callback3(trimmed);
    if (!callback2(trimmed)) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ Invalid URL format. Please provide a valid website URL.",
        },
        sendOptions,
      );
    }
    try {
      const content = {
        text: "📸",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const content2 = {
        text:
          "📸 Taking screenshot of *" +
          trimmed +
          "*...\n\nPlease wait, this may take a few seconds.",
      };
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, content2, sendOptions);
      const callback4Result = await callback4(trimmed);
      const replaced = new URL(trimmed).hostname.replace(/^www\./, "");
      const caption =
        "📸 *Website Screenshot*\n\n" +
        ("🔗 *URL:* " + trimmed + "\n") +
        ("🌐 *Domain:* " + replaced + "\n") +
        ("📅 *Taken:* " + new Date().toLocaleString() + "\n\n") +
        ("> " + footer);
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          image: callback4Result,
          caption,
          mimetype: "image/png",
          fileName: "screenshot-" + replaced + "-" + Date.now() + ".png",
        },
        sendOptions2,
      );
      if (sentMessage) {
        const options2 = {
          delete: sentMessage.key,
        };
        await sock.sendMessage(chatId, options2);
      }
      const content3 = {
        text: "✅",
        key: msg.key,
      };
      const options2 = {
        react: content3,
      };
      await sock.sendMessage(chatId, options2);
    } catch (err) {
      console.error("Screenshot plugin error:", err.message);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      let text3 = "Failed to take screenshot. ";
      if (err.message.includes("timeout")) {
        text3 += "The request timed out. The website might be slow or unavailable.";
      } else if (err.message.includes("ENOTFOUND")) {
        text3 += "Could not resolve the domain. Please check if the URL is correct.";
      } else if (err.message.includes("ECONNREFUSED")) {
        text3 += "Connection refused. The website might be down.";
      } else if (err.message.includes("404")) {
        text3 += "Website not found (404).";
      } else if (err.message.includes("did not return an image")) {
        text3 += "The API did not return a valid screenshot.";
      } else {
        text3 += err.message || "Please try again later.";
      }
      const content2 = {
        text: "❌ " + text3 + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    }
  },
};
