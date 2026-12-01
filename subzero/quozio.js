// Powered by Mr Frank
module.exports = {
  command: "qmaker",
  aliases: ["qmkr", "quozio"],
  category: "tools",
  description: "Create a quote image from text or replied message",
  usage: ".qmaker <text> or reply to a message",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    let value = args?.join(" ")?.trim();
    try {
      if (!value) {
        const conversation =
          msg?.message?.extendedTextMessage?.contextInfo?.quotedMessage?.conversation;
        if (!conversation) {
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(
            chatId,
            {
              text: "*Provide text or reply to a message to create a quote.*",
            },
            sendOptions,
          );
        }
        value = conversation;
      }
      const text = msg.pushName || msg?.key?.participant || "Anonymous";
      const options = {
        author: text,
        quote: value,
      };
      const response = await fetch("https://quozio.com/api/v1/quotes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(options),
      });
      const jsonResult = await response.json();
      if (!jsonResult?.quoteId) {
        throw new Error("Quote creation failed");
      }
      const quoteId = jsonResult.quoteId;
      const response2 = await fetch("https://quozio.com/api/v1/templates");
      const jsonResult2 = await response2.json();
      const data = jsonResult2.data;
      if (!data?.length) {
        throw new Error("No templates found");
      }
      const templateId = data[Math.floor(Math.random() * data.length)];
      const response3 = await fetch(
        "https://quozio.com/api/v1/quotes/" +
          quoteId +
          "/imageUrls?templateId=" +
          templateId.templateId,
      );
      const jsonResult3 = await response3.json();
      if (!jsonResult3?.medium) {
        throw new Error("Image generation failed");
      }
      const options2 = {
        url: jsonResult3.medium,
      };
      const options3 = {
        image: options2,
        caption: "📝 Quote Created\n\nAuthor: " + text + "\n\n" + value,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
    } catch (err) {
      console.error("Quote plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to create quote. Try again later.",
        },
        sendOptions,
      );
    }
  },
};
