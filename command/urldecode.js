// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const { exec } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const fs = require("fs");
const promisifyResult = promisify(exec);
const count = 60000;
function fn(message) {
  return message?.message?.extendedTextMessage?.contextInfo?.quotedMessage || null;
}
async function sendHelper(sock, arg, arg2, quoted, length, fileName) {
  if (length.length > count) {
    const joinedPath = path.join(process.cwd(), "temp", fileName);
    fs.mkdirSync(path.dirname(joinedPath), {
      recursive: true,
    });
    fs.writeFileSync(joinedPath, length);
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(
      arg,
      {
        document: fs.readFileSync(joinedPath),
        mimetype: "text/plain",
        fileName,
        caption: "🌐 Result too large for WhatsApp, sent as file.",
        ...arg2,
      },
      sendOptions,
    );
    try {
      fs.unlinkSync(joinedPath);
    } catch {}
  } else {
    const content = {
      text: length,
      ...arg2,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(arg, content, sendOptions);
  }
}
module.exports = {
  command: "urldecode",
  aliases: ["urlencode", "urlextract", "links", "extractlinks"],
  category: "utility",
  description: "Encode/decode URLs or extract all links from text/files",
  usage: ".urldecode <url>\n.urlencode <text>\n.extractlinks <text or reply to file>",
  async handler(sock, quoted, args, arg) {
    const { chatId, channelInfo, userMessage } = arg;
    const joinedPath = path.join(process.cwd(), "utils", "urltool.py");
    if (!fs.existsSync(joinedPath)) {
      const content = {
        text: "❌ urltool.py not found in utils/.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const value = fn(quoted);
    const text = value?.conversation || value?.extendedTextMessage?.text || "";
    const flag = !!value?.documentMessage;
    let text2 = "decode";
    if (
      userMessage.startsWith("urlencode") ||
      userMessage.startsWith("/urlencode") ||
      userMessage.startsWith(".urlencode") ||
      userMessage.startsWith("!urlencode")
    ) {
      text2 = "encode";
    } else if (
      userMessage.startsWith("extractlinks") ||
      userMessage.startsWith("/extractlinks") ||
      userMessage.startsWith(".extractlinks") ||
      userMessage.startsWith("!extractlinks") ||
      userMessage.startsWith("links")
    ) {
      text2 = "extract";
    } else if (args[0]?.toLowerCase() === "encode") {
      text2 = "encode";
      args = args.slice(1);
    } else if (args[0]?.toLowerCase() === "extract" || args[0]?.toLowerCase() === "links") {
      text2 = "extract";
      args = args.slice(1);
    } else if (args[0]?.toLowerCase() === "decode") {
      text2 = "decode";
      args = args.slice(1);
    }
    const text3 = args.join(" ").trim() || text;
    if (!text3 && !flag) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "🌐 *URL Tools*\n\n*Decode a URL:*\n`.urldecode https://example.com/path%20with%20spaces`\n\n*Encode text to URL:*\n`.urlencode hello world & more`\n\n*Extract all links from text:*\n`.extractlinks <paste text>`\nOr reply to any text message or file with `.extractlinks`\n\n*Shortcut modes:*\n`.urldecode encode <text>`\n`.urldecode extract <text>`",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    const joinedPath2 = path.join(process.cwd(), "temp");
    fs.mkdirSync(joinedPath2, {
      recursive: true,
    });
    const now = Date.now();
    try {
      let trim;
      if (flag && value && text2 === "extract") {
        const content = {
          text: "⏳ Reading file...",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        const options = {
          documentMessage: value.documentMessage,
        };
        const options2 = {
          message: options,
        };
        const options22 = options2;
        const downloadMediaMessageResult = await downloadMediaMessage(options22, "buffer", {});
        const joinedPath3 = path.join(joinedPath2, "url_in_" + now + ".txt");
        fs.writeFileSync(joinedPath3, downloadMediaMessageResult);
        const promisifyResultResult = await promisifyResult(
          'python3 "' + joinedPath + '" extract --file "' + joinedPath3 + '"',
          {
            timeout: 30000,
          },
        );
        trim = promisifyResultResult.stdout;
        try {
          fs.unlinkSync(joinedPath3);
        } catch {}
      } else {
        const replaced = text3.replace(/'/g, "'\"'\"'");
        const promisifyResultResult = await promisifyResult(
          'python3 "' + joinedPath + '" ' + text2 + " '" + replaced + "'",
          {
            timeout: 30000,
          },
        );
        trim = promisifyResultResult.stdout;
      }
      const parsed = JSON.parse(trim.trim());
      if (parsed.error) {
        const content = {
          text: "❌ " + parsed.error,
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      let text4 = "";
      if (text2 === "decode") {
        text4 =
          "🌐 *URL Decoder*\n\n" +
          ("📥 *Original:*\n`" + parsed.original + "`\n\n") +
          ("📤 *Decoded:*\n`" + parsed.decoded + "`");
        if (parsed.scheme) {
          text4 +=
            "\n\n🔍 *Breakdown:*\n• Scheme: " +
            parsed.scheme +
            "\n• Host: " +
            parsed.host +
            "\n• Path: " +
            parsed.path;
        }
        if (parsed.query_params) {
          const joined = Object.entries(parsed.query_params)
            .map(([key, value]) => "  • " + key + ": " + value)
            .join("\n");
          text4 += "\n• Params:\n" + joined;
        }
        if (parsed.fragment) {
          text4 += "\n• Fragment: " + parsed.fragment;
        }
      } else if (text2 === "encode") {
        text4 =
          "🌐 *URL Encoder*\n\n" +
          ("📥 *Original:*\n`" + parsed.original + "`\n\n") +
          ("🔒 *Fully Encoded:*\n`" + parsed.fully_encoded + "`\n\n") +
          ("🔓 *Safe Encoded:*\n`" + parsed.safe_encoded + "`");
      } else if (parsed.total === 0) {
        text4 = "🌐 *Link Extractor*\n\n❌ No links found in the text.";
      } else {
        const items = ["🌐 *Link Extractor — " + parsed.total + " links found*\n"];
        if (parsed.social?.length) {
          items.push("📱 *Social Media (" + parsed.social.length + "):*");
          parsed.social.forEach((entry) => items.push("• " + entry));
          items.push("");
        }
        if (parsed.media?.length) {
          items.push("🖼️ *Media Files (" + parsed.media.length + "):*");
          parsed.media.forEach((entry) => items.push("• " + entry));
          items.push("");
        }
        if (parsed.documents?.length) {
          items.push("📄 *Documents (" + parsed.documents.length + "):*");
          parsed.documents.forEach((entry) => items.push("• " + entry));
          items.push("");
        }
        if (parsed.other?.length) {
          items.push("🔗 *Other Links (" + parsed.other.length + "):*");
          parsed.other.forEach((entry) => items.push("• " + entry));
        }
        text4 = items.join("\n");
      }
      await sendHelper(sock, chatId, channelInfo, quoted, text4, "urls_" + now + ".txt");
    } catch (err) {
      const content = {
        text: "❌ Failed: " + err.message,
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
