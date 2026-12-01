// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const { exec } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const fs = require("fs");
const promisifyResult = promisify(exec);
function fn(message) {
  return message?.message?.extendedTextMessage?.contextInfo?.quotedMessage || null;
}
function fn2(arg) {
  if (arg?.imageMessage) {
    return "image";
  }
  if (arg?.videoMessage) {
    return "video";
  }
  if (arg?.audioMessage) {
    return "audio";
  }
  if (arg?.documentMessage) {
    return "document";
  }
  if (arg?.stickerMessage) {
    return "sticker";
  }
  return null;
}
module.exports = {
  command: "dna",
  aliases: ["dnaencode", "dnadecode"],
  category: "utility",
  description: "Encode any text or media to DNA sequence (ATCG) or decode it back",
  usage: ".dna encode <text or reply to media>\n.dna decode <DNA or reply to DNA file>",
  async handler(sock, quoted, args, arg) {
    const { chatId, channelInfo } = arg;
    const value = fn(quoted);
    const text = value?.conversation || value?.extendedTextMessage?.text || "";
    const value2 = fn2(value);
    if (!args.length) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "🧬 *DNA Encoder / Decoder*\n\n*Text:*\n`.dna encode Hello World`\n`.dna decode ATCGATCG...`\n\n*Media/File (reply to any media):*\n`.dna encode` — reply to image/video/audio/doc\n`.dna decode` — reply to a .txt file with DNA\n\nℹ️ Each byte becomes 4 DNA bases (A, T, C, G)",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    const value3 = args[0]?.toLowerCase();
    if (value3 !== "encode" && value3 !== "decode") {
      const content = {
        text: "❌ Use `encode` or `decode`",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const joinedPath = path.join(process.cwd(), "utils", "bin", "dna");
    if (!fs.existsSync(joinedPath)) {
      const content = {
        text: "❌ DNA binary not available on this server (g++ not installed).",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const joinedPath2 = path.join(process.cwd(), "temp");
    fs.mkdirSync(joinedPath2, {
      recursive: true,
    });
    const now = Date.now();
    try {
      if (value3 === "encode") {
        let buffer;
        let value4;
        if (value2 && value) {
          const content = {
            text: "⏳ Downloading media...",
            ...channelInfo,
          };
          const sendOptions = {
            quoted,
          };
          await sock.sendMessage(chatId, content, sendOptions);
          const options = {
            [value2 + "Message"]: value[value2 + "Message"],
          };
          const options2 = {
            message: options,
          };
          const options22 = options2;
          buffer = await downloadMediaMessage(options22, "buffer", {});
          value4 = value2 + " file (" + buffer.length + " bytes)";
        } else {
          const text2 = args.slice(1).join(" ").trim() || text;
          if (!text2) {
            const content = {
              text: "❌ No input. Provide text or reply to a media message.",
              ...channelInfo,
            };
            const sendOptions = {
              quoted,
            };
            return await sock.sendMessage(chatId, content, sendOptions);
          }
          buffer = Buffer.from(text2, "utf8");
          value4 = "text (" + buffer.length + " bytes)";
        }
        const joinedPath3 = path.join(joinedPath2, "dna_in_" + now + ".bin");
        const joinedPath4 = path.join(joinedPath2, "dna_out_" + now + ".txt");
        fs.writeFileSync(joinedPath3, buffer);
        const content = {
          text: "🧬 Encoding to DNA...",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        const text2 = buffer.toString("base64");
        const joinedPath5 = path.join(joinedPath2, "dna_b64_" + now + ".txt");
        fs.writeFileSync(joinedPath5, text2);
        const promisifyResultResult = await promisifyResult(
          '"' + joinedPath + '" encode "' + text2 + '"',
          {
            timeout: 30000,
            maxBuffer: 52428800,
          },
        );
        const trimmed = promisifyResultResult.stdout.trim();
        fs.writeFileSync(joinedPath4, trimmed);
        const sendOptions2 = {
          quoted,
        };
        await sock.sendMessage(
          chatId,
          {
            document: fs.readFileSync(joinedPath4),
            mimetype: "text/plain",
            fileName: "dna_encoded_" + now + ".txt",
            caption:
              "🧬 *DNA Encoded*\n\n" +
              ("📥 *Source:* " + value4 + "\n") +
              ("📤 *DNA bases:* " + trimmed.length.toLocaleString() + "\n\n") +
              "_Reply to this file with `.dna decode` to restore_",
            ...channelInfo,
          },
          sendOptions2,
        );
        for (const filePath of [joinedPath3, joinedPath4, joinedPath5]) {
          try {
            fs.unlinkSync(filePath);
          } catch {}
        }
      } else {
        let replace;
        if (value?.documentMessage) {
          const content = {
            text: "⏳ Reading DNA file...",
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
          replace = downloadMediaMessageResult.toString("utf8").trim();
        } else {
          replace = args.slice(1).join(" ").trim() || text;
        }
        if (!replace) {
          const content = {
            text: "❌ No DNA input. Provide DNA text or reply to a DNA .txt file.",
            ...channelInfo,
          };
          const sendOptions = {
            quoted,
          };
          return await sock.sendMessage(chatId, content, sendOptions);
        }
        if (!/^[ATCGatcg\s]+$/.test(replace)) {
          const content = {
            text: "❌ Invalid DNA sequence. Only A, T, C, G allowed.",
            ...channelInfo,
          };
          const sendOptions = {
            quoted,
          };
          return await sock.sendMessage(chatId, content, sendOptions);
        }
        const replaced = replace.replace(/\s/g, "");
        const content = {
          text: "🔬 Decoding DNA...",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        const { stdout, stderr } = await promisifyResult(
          '"' + joinedPath + '" decode "' + replaced + '"',
          {
            timeout: 30000,
            maxBuffer: 52428800,
          },
        );
        if (stderr && !stdout) {
          const sendOptions2 = {
            quoted,
          };
          return await sock.sendMessage(
            chatId,
            {
              text: "❌ " + stderr.trim(),
              ...channelInfo,
            },
            sendOptions2,
          );
        }
        const trimmed = stdout.trim();
        const test = /^[A-Za-z0-9+/]+=*$/.test(trimmed) && trimmed.length % 4 === 0;
        if (test && trimmed.length > 100) {
          const fromResult = Buffer.from(trimmed, "base64");
          const joinedPath3 = path.join(joinedPath2, "dna_decoded_" + now + ".bin");
          fs.writeFileSync(joinedPath3, fromResult);
          const sendOptions2 = {
            quoted,
          };
          await sock.sendMessage(
            chatId,
            {
              document: fromResult,
              mimetype: "application/octet-stream",
              fileName: "dna_decoded_" + now,
              caption:
                "🧬 *DNA Decoded*\n\n" +
                ("📦 *Restored file:* " + fromResult.length.toLocaleString() + " bytes"),
              ...channelInfo,
            },
            sendOptions2,
          );
          try {
            fs.unlinkSync(joinedPath3);
          } catch {}
        } else if (trimmed.length > 800) {
          const joinedPath3 = path.join(joinedPath2, "dna_decoded_" + now + ".txt");
          fs.writeFileSync(joinedPath3, trimmed);
          const sendOptions2 = {
            quoted,
          };
          await sock.sendMessage(
            chatId,
            {
              document: fs.readFileSync(joinedPath3),
              mimetype: "text/plain",
              fileName: "dna_decoded_" + now + ".txt",
              caption: "🧬 *DNA Decoded* — " + trimmed.length + " chars",
              ...channelInfo,
            },
            sendOptions2,
          );
          try {
            fs.unlinkSync(joinedPath3);
          } catch {}
        } else {
          const sendOptions2 = {
            quoted,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "🧬 *DNA Decoded*\n\n" + ("📤 *Result:*\n```\n" + trimmed + "\n```"),
              ...channelInfo,
            },
            sendOptions2,
          );
        }
      }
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
