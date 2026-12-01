// Powered by Mr Frank
const text = "https://shizoapi.onrender.com/api/pies";
const items = ["china", "indonesia", "japan", "korea", "hijab"];
async function fn(arg) {
  const text2 = text + "/" + arg + "?apikey=shizo";
  const response = await fetch(text2);
  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }
  const text3 = response.headers.get("content-type") || "";
  if (!text3.includes("image")) {
    throw new Error("API did not return an image");
  }
  return response.arrayBuffer().then((data) => Buffer.from(data));
}
module.exports = {
  command: "pies",
  aliases: ["pie"],
  category: "images",
  description: "Get a pies image from a specific country",
  usage: ".pies <country>\nAvailable countries: " + items.join(", "),
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const lower = (args[0] || "").toLowerCase();
    if (!lower) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "Usage: .pies <country>\nCountries: " + items.join(", "),
        },
        sendOptions,
      );
      return;
    }
    if (!items.includes(lower)) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "Unsupported country: " + lower + ". Try one of: " + items.join(", "),
        },
        sendOptions,
      );
      return;
    }
    try {
      const value = await fn(lower);
      const options = {
        image: value,
        caption: "🍰 pies: " + lower,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options, sendOptions);
    } catch (err) {
      console.error("Pies Command Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch image. Please try again.",
        },
        sendOptions,
      );
    }
  },
};
