// Powered by Mr Frank
const axios = require("axios");
const form_data = require("form-data");
const { proto, downloadContentFromMessage } = require("@whiskeysockets/baileys");
const config = require("../config.js");
const footer = config.footer;
const text = process.env.OCR_API_KEY || "K81241004488957";
const text2 = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
async function fn(arg) {
  const stream = await downloadContentFromMessage(arg, "image");
  const items = [];
  for await (const value of stream) {
    items.push(value);
  }
  return Buffer.concat(items);
}
async function sendHelper(sock, arg, arg2) {
  const { title, text, footer, interactiveButtons } = arg2;
  const content = {
    text,
  };
  const content2 = {
    text: footer,
  };
  const options = {
    title,
    hasMediaAttachment: false,
  };
  const options2 = {
    interactiveMessage: proto.Message.InteractiveMessage.create({
      body: proto.Message.InteractiveMessage.Body.create(content),
      footer: proto.Message.InteractiveMessage.Footer.create(content2),
      header: proto.Message.InteractiveMessage.Header.create(options),
      nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
        buttons: interactiveButtons.map((item) => ({
          name: item.name,
          buttonParamsJson: item.buttonParamsJson,
        })),
      }),
    }),
  };
  const options3 = {
    message: options2,
  };
  const options4 = {
    viewOnceMessage: options3,
  };
  const options42 = options4;
  await sock.relayMessage(arg, options42, {});
}
module.exports = {
  command: "ocr",
  aliases: ["readtext", "extracttext", "scanimage"],
  category: "tools",
  description: "Extract text from an image",
  usage: ".ocr (reply to an image)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const stanzaId = msg.message?.extendedTextMessage?.contextInfo?.stanzaId;
    if (!quotedMessage) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "📝 *OCR Text Extractor*\n\nPlease reply to an image to extract text from it.\n\nUsage: Reply to an image with .ocr\n\n" +
            ("> " + footer),
        },
        sendOptions,
      );
    }
    if (!quotedMessage.imageMessage) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ *Please reply to an image.*",
        },
        sendOptions,
      );
    }
    const content = {
      text: "⏳",
      key: msg.key,
    };
    const options = {
      react: content,
    };
    await sock.sendMessage(chatId, options);
    const sendOptions = {
      quoted: msg,
    };
    const sentMessage = await sock.sendMessage(
      chatId,
      {
        text: "📝 *OCR Processing*\n\n🔍 Extracting text from image... Please wait.",
      },
      sendOptions,
    );
    try {
      const value = await fn(quotedMessage.imageMessage);
      const form_data2 = new form_data();
      form_data2.append("apikey", text);
      form_data2.append("language", "eng");
      form_data2.append("isOverlayRequired", "false");
      form_data2.append("file", value, {
        filename: "image.jpg",
        contentType: "image/jpeg",
      });
      const response = await axios.post("https://api.ocr.space/parse/image", form_data2, {
        headers: form_data2.getHeaders(),
        maxBodyLength: Infinity,
        timeout: 30000,
      });
      if (response.data.OCRExitCode !== 1) {
        const options2 = {
          delete: sentMessage.key,
        };
        await sock.sendMessage(chatId, options2);
        const content2 = {
          text: "❌",
          key: msg.key,
        };
        const options3 = {
          react: content2,
        };
        await sock.sendMessage(chatId, options3);
        const sendOptions2 = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *OCR failed.*\n\nThe API could not process the image.",
          },
          sendOptions2,
        );
      }
      const value2 = response.data.ParsedResults?.[0]?.ParsedText?.trim();
      if (!value2) {
        const options2 = {
          delete: sentMessage.key,
        };
        await sock.sendMessage(chatId, options2);
        const content2 = {
          text: "❌",
          key: msg.key,
        };
        const options3 = {
          react: content2,
        };
        await sock.sendMessage(chatId, options3);
        const sendOptions2 = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *No text detected.*\n\nThe image may not contain any readable text.",
          },
          sendOptions2,
        );
      }
      const options2 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options2);
      const sliceResult = value2.slice(0, 3500);
      const length = value2.length;
      const value3 = length > 3500;
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options3 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options3);
      try {
        await sendHelper(sock, chatId, {
          title: "📝 OCR RESULT",
          text: sliceResult + (value3 ? "\n\n_[Text truncated due to length]_" : ""),
          footer: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕𝟕 | " + length + " characters",
          interactiveButtons: [
            {
              name: "cta_copy",
              buttonParamsJson: JSON.stringify({
                display_text: "📋 Copy Text",
                copy_code: value2,
              }),
            },
          ],
        });
      } catch (err) {
        console.error("Interactive message failed:", err);
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "📝 *OCR Result*\n\n" +
              ("```" + sliceResult + "```\n\n") +
              ("📊 *Characters:* " + length + "\n") +
              ("" + (value3 ? "⚠️ *Note:* Text truncated for display.\n" : "")) +
              ("\n> " + footer),
          },
          sendOptions2,
        );
      }
    } catch (err) {
      console.error("OCR Error:", err);
      try {
        const options2 = {
          delete: sentMessage.key,
        };
        await sock.sendMessage(chatId, options2);
      } catch {}
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
      let text3 = "Failed to process OCR.";
      if (err.code === "ECONNABORTED") {
        text3 = "Request timeout. Please try again.";
      } else if (err.response?.status === 403) {
        text3 = "API key invalid or expired.";
      } else if (err.message.includes("socket")) {
        text3 = "Network error. Please check your connection.";
      }
      const content3 = {
        text: "❌ *OCR Error*\n\n" + text3 + "\n\n> " + footer,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions2);
    }
  },
};
