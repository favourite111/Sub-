// Powered by Mr Frank
import { createRequire } from "module";
const require = createRequire(import.meta.url);
// api-qasim ships CJS behind an ESM wrapper ("export * from ./index.js"),
// which never re-exports `default` — load the CJS entry explicitly.
const api_qasim = require("api-qasim");
const api_qasim2 = api_qasim;
export default {
  command: "stext",
  aliases: ["fancytext", "textstyle", "styletext"],
  category: "menu",
  description: "Style text in different fancy formats",
  usage: ".stext <text>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const joined = args.join(" ");
    try {
      if (!joined || joined.trim() === "") {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "*Please provide a text to style.*\nExample: .stext Hello",
          },
          sendOptions,
        );
        return;
      }
      const styletextResult = await api_qasim2.styletext(joined);
      if (!Array.isArray(styletextResult) || styletextResult.length === 0) {
        throw new Error("No styled text found.");
      }
      let text = "Reply with choosen number:\n\n";
      styletextResult.forEach((entry, entry2) => {
        const entry3 = entry.result || entry;
        text += "*" + (entry2 + 1) + ".* " + entry3 + "\n";
      });
      const content = {
        text,
      };
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, content, sendOptions);
      sock.styletext = sock.styletext || {};
      sock.styletext[sentMessage.key.id] = styletextResult;
      const callback = async ({ messages }) => {
        const message = messages[0];
        if (!message.message || !message.key || !message.key.remoteJid) {
          return;
        }
        if (message.key.remoteJid !== chatId) {
          return;
        }
        let flag = false;
        if (
          message.message.extendedTextMessage &&
          message.message.extendedTextMessage.contextInfo &&
          message.message.extendedTextMessage.contextInfo.quotedMessage
        ) {
          const id =
            message.message.extendedTextMessage.contextInfo.stanzaId ||
            message.message.extendedTextMessage.contextInfo.quotedMessageKey?.id;
          if (id === sentMessage.key.id) {
            flag = true;
          }
        }
        let text2 = message.message.conversation || "";
        if (message.message.extendedTextMessage && message.message.extendedTextMessage.text) {
          text2 = message.message.extendedTextMessage.text;
        }
        if (!text2) {
          return;
        }
        if (!flag && message.message.conversation !== sentMessage.key.id) {
          return;
        }
        const number = parseInt(text2.trim(), 10);
        if (!isNaN(number) && number >= 1 && number <= styletextResult.length) {
          const result = styletextResult[number - 1].result || styletextResult[number - 1];
          const content2 = {
            text: result,
          };
          await sock.sendMessage(message.key.remoteJid, content2, {
            quoted: message,
          });
          delete sock.styletext[sentMessage.key.id];
          sock.ev.off("messages.upsert", callback);
        } else {
          const content2 = {
            text:
              "Invalid selection. Please choose a number between 1 and " +
              styletextResult.length +
              ".",
          };
          await sock.sendMessage(message.key.remoteJid, content2, {
            quoted: message,
          });
        }
      };
      sock.ev.on("messages.upsert", callback);
    } catch (err) {
      console.error("Error in styleTextCommand:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to style the text. Please try again later.",
        },
        sendOptions,
      );
    }
  },
};
