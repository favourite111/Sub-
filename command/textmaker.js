// Powered by Mr Frank
const mumaker = require("mumaker");
const config = require("../config.js");
const items = [
  "metallic",
  "ice",
  "snow",
  "impressive",
  "matrix",
  "light",
  "neon",
  "devil",
  "purple",
  "thunder",
  "leaves",
  "1917",
  "arena",
  "hacker",
  "sand",
  "blackpink",
  "glitch",
  "fire",
];
module.exports = {
  command: "ephoto",
  aliases: ["tmaker", "textmaker"],
  category: "menu",
  description: "Generate styled text with various effects",
  usage: ".ephoto <type> <text>",
  async handler(sock, key, args) {
    const remoteJid = key.key.remoteJid;
    const search = args[0]?.toLowerCase();
    const joined = args.slice(1).join(" ");
    if (!search || !items.includes(search) || !joined) {
      let text =
        "✨🎨 *EPHOTO TEXT MAKER* 🎨✨\n━━━━━━━━━━━━━━━━━━━\n🖌️ *Create stunning text styles*\n⚡ Fast • Stylish • HD Effects\n\n📌 *Usage*\n👉 *.ephoto <type> <text>*\n📖 Example:\n👉 *.ephoto metallic Hello*\n\n━━━━━━━━━━━━━━━━━━━\n🎭 *AVAILABLE STYLES*\n";
      items.forEach((entry, entry2) => {
        text += "🔹 *" + (entry2 + 1) + ".* " + entry + "\n";
      });
      text +=
        "━━━━━━━━━━━━━━━━━━━\n💡 *Tip:* Use short & clear text for best results\n🤖 " +
        config.footer;
      const content = {
        text,
      };
      const sendOptions = {
        quoted: key,
      };
      return await sock.sendMessage(remoteJid, content, sendOptions);
    }
    try {
      let value;
      switch (search) {
        case "metallic":
          value = "https://en.ephoto360.com/impressive-decorative-3d-metal-text-effect-798.html";
          break;
        case "ice":
          value = "https://en.ephoto360.com/ice-text-effect-online-101.html";
          break;
        case "snow":
          value = "https://en.ephoto360.com/create-a-snow-3d-text-effect-free-online-621.html";
          break;
        case "impressive":
          value = "https://en.ephoto360.com/create-3d-colorful-paint-text-effect-online-801.html";
          break;
        case "matrix":
          value = "https://en.ephoto360.com/matrix-text-effect-154.html";
          break;
        case "light":
          value = "https://en.ephoto360.com/light-text-effect-futuristic-technology-style-648.html";
          break;
        case "neon":
          value =
            "https://en.ephoto360.com/create-colorful-neon-light-text-effects-online-797.html";
          break;
        case "devil":
          value = "https://en.ephoto360.com/neon-devil-wings-text-effect-online-683.html";
          break;
        case "purple":
          value = "https://en.ephoto360.com/purple-text-effect-online-100.html";
          break;
        case "thunder":
          value = "https://en.ephoto360.com/thunder-text-effect-online-97.html";
          break;
        case "leaves":
          value =
            "https://en.ephoto360.com/green-brush-text-effect-typography-maker-online-153.html";
          break;
        case "1917":
          value = "https://en.ephoto360.com/1917-style-text-effect-523.html";
          break;
        case "arena":
          value = "https://en.ephoto360.com/create-cover-arena-of-valor-by-mastering-360.html";
          break;
        case "hacker":
          value = "https://en.ephoto360.com/create-anonymous-hacker-avatars-cyan-neon-677.html";
          break;
        case "sand":
          value = "https://en.ephoto360.com/write-names-and-messages-on-the-sand-online-582.html";
          break;
        case "blackpink":
          value =
            "https://en.ephoto360.com/create-a-blackpink-style-logo-with-members-signatures-810.html";
          break;
        case "glitch":
          value = "https://en.ephoto360.com/create-digital-glitch-text-effects-online-767.html";
          break;
        case "fire":
          value = "https://en.ephoto360.com/flame-lettering-effect-372.html";
          break;
      }
      const ephotoResult = await mumaker.ephoto(value, joined);
      if (!ephotoResult?.image) {
        throw new Error("No image URL received from the API");
      }
      const options = {
        url: ephotoResult.image,
      };
      const options2 = {
        image: options,
        caption: "🔥 *GENERATED SUCCESSFULLY* 🔥\n✨ " + config.footer,
      };
      const sendOptions = {
        quoted: key,
      };
      await sock.sendMessage(remoteJid, options2, sendOptions);
    } catch (err) {
      console.error("Error generating styled text:", err);
      const content = {
        text: "❌ *Generation Failed*\nReason: " + err.message,
      };
      const sendOptions = {
        quoted: key,
      };
      await sock.sendMessage(remoteJid, content, sendOptions);
    }
  },
};
