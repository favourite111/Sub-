// Powered by Mr Frank
const axios = require("axios");
const cheerio = require("cheerio");
async function fn(arg) {
  try {
    const { data } = await axios.get(arg, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
      },
    });
    const loadResult = cheerio.load(data);
    const attrResult = loadResult("#downloadButton").attr("href");
    const attrResult2 =
      loadResult("div.dl-info > div.promo-text").text().trim() ||
      loadResult(".dl-btn-label").attr("title");
    const text =
      loadResult("#downloadButton")
        .text()
        .replace(/Download|[\(\)]|\s/g, "")
        .trim() || "Unknown";
    const popResult = attrResult2.split(".").pop();
    const options = {
      name: attrResult2,
      size: text,
      link: attrResult,
      ext: popResult,
    };
    return options;
  } catch (err) {
    return null;
  }
}
module.exports = {
  command: "mediafire",
  aliases: ["mfire", "mf"],
  category: "download",
  description: "Download files from MediaFire",
  usage: ".mediafire <url>",
  async handler(sock, quoted, args, extra) {
    const { chatId } = extra;
    const joined = args.join(" ");
    const sendOptions = {
      quoted,
    };
    if (!joined) {
      return await sock.sendMessage(
        chatId,
        {
          text: "❌ Provide a MediaFire URL.\n\nExample:\n.mfire https://www.mediafire.com/file/5e54xv2cislhfgb/twoxzhn.zip/file",
        },
        sendOptions,
      );
    }
    try {
      const value = await fn(joined);
      if (!value || !value.link) {
        const sendOptions2 = {
          quoted,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to parse MediaFire page. Link might be private or broken.",
          },
          sendOptions2,
        );
      }
      let text = "≡ *MEDIAFIRE DOWNLOADER*\n\n";
      text += "▢ *File:* " + value.name + "\n";
      text += "▢ *Size:* " + value.size + "\n";
      text += "▢ *Extension:* " + value.ext + "\n\n";
      text += "*Download In Progress... Please Wait ⌛*";
      const content = {
        text,
      };
      const sendOptions2 = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions2);
      const options = {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
        Referer: joined,
      };
      const requestOptions = {
        method: "get",
        url: value.link,
        responseType: "arraybuffer",
        headers: options,
      };
      const axiosResult = await axios(requestOptions);
      const fromResult = Buffer.from(axiosResult.data);
      if (fromResult.length < 10000) {
        return await sock.sendMessage(chatId, {
          text: "❌ Error: The downloaded file is corrupt or invalid.",
        });
      }
      let text2 = "application/octet-stream";
      const options3 = {
        zip: "application/zip",
        pdf: "application/pdf",
        apk: "application/vnd.android.package-archive",
        mp4: "video/mp4",
        mp3: "audio/mpeg",
        jpg: "image/jpeg",
        png: "image/png",
      };
      if (options3[value.ext.toLowerCase()]) {
        text2 = options3[value.ext.toLowerCase()];
      }
      const options4 = {
        document: fromResult,
        fileName: value.name,
        mimetype: text2,
        caption: "✅ *Download Complete:* " + value.name,
      };
      const sendOptions3 = {
        quoted,
      };
      await sock.sendMessage(chatId, options4, sendOptions3);
    } catch (err) {
      console.error("MF Download Error:", err);
      const sendOptions2 = {
        quoted,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Error: " + err.message,
        },
        sendOptions2,
      );
    }
  },
};
