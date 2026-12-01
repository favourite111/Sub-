// Powered by Mr Frank
const { prepareWAMessageMedia, generateWAMessageFromContent, proto, downloadContentFromMessage } = require("@whiskeysockets/baileys");
const config = require("../config.js");
const footer = config.footer;
const options = {
  green: 4280669030,
  red: 4294901760,
  blue: 4278190335,
  yellow: 4294967040,
  purple: 4286578816,
  black: 4278190080,
  white: 4294967295,
  orange: 4294944000,
};
async function fn(arg, arg2) {
  const stream = await downloadContentFromMessage(arg, arg2);
  const items = [];
  for await (const value of stream) {
    items.push(value);
  }
  return Buffer.concat(items);
}
module.exports = {
  command: "groupstatus",
  aliases: ["gstatus", "gs", "gcstory"],
  category: "group",
  description: "Send group status message with text or media",
  usage: ".groupstatus2 <groupjid,text,color> or reply to media with .groupstatus2",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const endsWithResult = chatId.endsWith("@g.us");
    const content = {
      text: "⏳",
      key: msg.key,
    };
    const options2 = {
      react: content,
    };
    await sock.sendMessage(chatId, options2);
    try {
      let value;
      let value2;
      let green = options.green;
      let quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
      if (!endsWithResult) {
        if (quotedMessage) {
          if (args.length < 1) {
            const content2 = {
              text: "❌",
              key: msg.key,
            };
            const options3 = {
              react: content2,
            };
            await sock.sendMessage(chatId, options3);
            const sendOptions = {
              quoted: msg,
            };
            return sock.sendMessage(
              chatId,
              {
                text: "❌ *Please provide the group JID*\n\nUsage: .gstatus2 groupjid\nExample: .gstatus2 123456789-123456@g.us",
              },
              sendOptions,
            );
          }
          value = args[0];
        } else {
          if (args.length < 1) {
            const content2 = {
              text: "❌",
              key: msg.key,
            };
            const options3 = {
              react: content2,
            };
            await sock.sendMessage(chatId, options3);
            const sendOptions = {
              quoted: msg,
            };
            return sock.sendMessage(
              chatId,
              {
                text:
                  "📢 *Group Status Message*\n\nUsage: .groupstatus2 groupjid,text,color\nExample: .groupstatus2 123456789-123456@g.us,Hello group!,blue\n\n" +
                  ("*Available Colors:* " + Object.keys(options).join(", ") + "\n\n") +
                  "You can also reply to an image/video/audio in PM with .groupstatus2 groupjid\n\n" +
                  ("> " + footer),
              },
              sendOptions,
            );
          }
          const joined = args.join(" ");
          const mapped = joined.split(",").map((text) => text.trim());
          if (mapped.length < 2) {
            const content2 = {
              text: "❌",
              key: msg.key,
            };
            const options3 = {
              react: content2,
            };
            await sock.sendMessage(chatId, options3);
            const sendOptions = {
              quoted: msg,
            };
            return sock.sendMessage(
              chatId,
              {
                text: "❌ *Please provide at least group JID and text separated by commas*",
              },
              sendOptions,
            );
          }
          value = mapped[0];
          value2 = mapped[1];
          if (mapped.length >= 3) {
            const lower = mapped[2].toLowerCase();
            if (options[lower]) {
              green = options[lower];
            }
          }
        }
      } else {
        value = chatId;
        quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      }
      let value3;
      if (quotedMessage) {
        const quotedMessage2 = msg.message.extendedTextMessage.contextInfo.quotedMessage;
        if (quotedMessage2.imageMessage) {
          const value4 = await fn(quotedMessage2.imageMessage, "image");
          const options3 = {
            image: value4,
            caption: quotedMessage2.imageMessage.caption || "",
          };
          const options4 = {
            upload: sock.waUploadToServer,
          };
          const prepareWAMessageMediaResult = await prepareWAMessageMedia(options3, options4);
          const options5 = {
            imageMessage: prepareWAMessageMediaResult.imageMessage,
          };
          value3 = options5;
        } else if (quotedMessage2.videoMessage) {
          const value4 = await fn(quotedMessage2.videoMessage, "video");
          const options3 = {
            video: value4,
            caption: quotedMessage2.videoMessage.caption || "",
          };
          const options4 = {
            upload: sock.waUploadToServer,
          };
          const prepareWAMessageMediaResult = await prepareWAMessageMedia(options3, options4);
          const options5 = {
            videoMessage: prepareWAMessageMediaResult.videoMessage,
          };
          value3 = options5;
        } else if (quotedMessage2.audioMessage) {
          const value4 = await fn(quotedMessage2.audioMessage, "audio");
          const options3 = {
            upload: sock.waUploadToServer,
          };
          const prepareWAMessageMediaResult = await prepareWAMessageMedia(
            {
              audio: value4,
              mimetype: quotedMessage2.audioMessage.mimetype || "audio/mp4",
              ptt: quotedMessage2.audioMessage.ptt || false,
            },
            options3,
          );
          const options4 = {
            audioMessage: prepareWAMessageMediaResult.audioMessage,
          };
          value3 = options4;
        } else {
          if (!endsWithResult) {
            const content2 = {
              text: "❌",
              key: msg.key,
            };
            const options3 = {
              react: content2,
            };
            await sock.sendMessage(chatId, options3);
            const sendOptions = {
              quoted: msg,
            };
            await sock.sendMessage(
              chatId,
              {
                text: "❌ *Unsupported quoted message type.*\nPlease quote an image, video, or audio message.",
              },
              sendOptions,
            );
          }
          return;
        }
      } else {
        if (!value2) {
          if (!endsWithResult) {
            const content2 = {
              text: "❌",
              key: msg.key,
            };
            const options3 = {
              react: content2,
            };
            await sock.sendMessage(chatId, options3);
            const sendOptions = {
              quoted: msg,
            };
            return sock.sendMessage(
              chatId,
              {
                text: "❌ *No message text provided.*",
              },
              sendOptions,
            );
          }
          return;
        }
        const content2 = {
          text: value2,
          backgroundArgb: green,
          font: 1,
        };
        const options3 = {
          extendedTextMessage: content2,
        };
        value3 = options3;
      }
      const options3 = {
        message: value3,
      };
      const options4 = {
        groupStatusMessageV2: options3,
      };
      const options42 = options4;
      const options5 = {
        userJid: sock.user.id,
      };
      const wamessage = generateWAMessageFromContent(
        value,
        proto.Message.fromObject(options42),
        options5,
      );
      await sock.relayMessage(value, wamessage.message, {
        messageId: wamessage.key.id,
      });
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options6 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options6);
      if (!endsWithResult) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "✅ *Group Status Sent Successfully*\n\n" +
              ("📍 *Group:* " + value + "\n") +
              ("📝 *Type:* " + (quotedMessage ? "Media Status" : "Text Status") + "\n") +
              (quotedMessage
                ? ""
                : "🎨 *Color:* " +
                  (Object.entries(options).find(([, value]) => value === green)?.[0] || "green") +
                  "\n") +
              ("\n> " + footer),
          },
          sendOptions,
        );
      }
    } catch (err) {
      console.error("GroupStatus Error:", err);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options3 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options3);
      if (!endsWithResult) {
        const content3 = {
          text: "❌ *Error sending group status*\n\n" + err.message + "\n\n> " + footer,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content3, sendOptions).catch(() => {});
      }
    }
  },
};
