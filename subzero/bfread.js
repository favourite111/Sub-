// Powered by Mr Frank
module.exports = {
  command: "bfdecode",
  aliases: ["brun", "bfread"],
  category: "tools",
  description: "Decode/Run Brainfuck code",
  usage: "Reply to BF code with .bfdecode",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      let text = args?.join("") || "";
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (quotedMessage) {
        text =
          quotedMessage.conversation ||
          quotedMessage.extendedTextMessage?.text ||
          quotedMessage.imageMessage?.caption ||
          quotedMessage.videoMessage?.caption ||
          "";
      }
      text = text.trim();
      if (!text) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "*Please reply to a Brainfuck code or provide it after the command.*",
          },
          sendOptions,
        );
      }
      const replaced = text.replace(/[^><+\-.,[\]]/g, "");
      const uint8Array = new Uint8Array(30000);
      let count = 0;
      let count2 = 0;
      let text2 = "";
      let count3 = 0;
      const count4 = 100000;
      while (count2 < replaced.length && count3 < count4) {
        const value = replaced[count2];
        if (value === ">") {
          count++;
        } else if (value === "<") {
          count--;
        } else if (value === "+") {
          uint8Array[count]++;
        } else if (value === "-") {
          uint8Array[count]--;
        } else if (value === ".") {
          text2 += String.fromCharCode(uint8Array[count]);
        } else if (value === "[") {
          if (uint8Array[count] === 0) {
            let count5 = 1;
            while (count5 > 0) {
              count2++;
              if (replaced[count2] === "[") {
                count5++;
              }
              if (replaced[count2] === "]") {
                count5--;
              }
            }
          }
        } else if (value === "]") {
          if (uint8Array[count] !== 0) {
            let count5 = 1;
            while (count5 > 0) {
              count2--;
              if (replaced[count2] === "]") {
                count5++;
              }
              if (replaced[count2] === "[") {
                count5--;
              }
            }
          }
        }
        count2++;
        count3++;
      }
      const content = {
        text: "*🔓 Decoded Result:* \n\n" + (text2 || "_No output generated_"),
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("BF Error:", err);
      await sock.sendMessage(chatId, {
        text: "❌ Error reading quoted message.",
      });
    }
  },
};
