// Powered by Mr Frank
const fs = require("fs");
const { exec } = require("child_process");
const path = require("path");
module.exports = {
  command: "emojimix",
  aliases: ["mixemoji", "emix"],
  category: "stickers",
  description: "Mix two emojis into a sticker",
  usage: ".emojimix 😎+🥰",
  async handler(sock, msg, arg, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      if (!arg[0]) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "🎴 Example: .emojimix 😎+🥰",
          },
          sendOptions,
        );
        return;
      }
      if (!arg[0].includes("+")) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "✳️ Separate the emoji with a *+* sign\n\n📌 Example:\n.emojimix 😎+🥰",
          },
          sendOptions,
        );
        return;
      }
      const [item, item2] = arg[0].split("+").map((item3) => item3.trim());
      const text =
        "https://tenor.googleapis.com/v2/featured?key=AIzaSyAyimkuYQYF_FXVALexPuGQctUWRURdCYQ&contentfilter=high&media_filter=png_transparent&component=proactive&collection=emoji_kitchen_v5" +
        ("&q=" + encodeURIComponent(item) + "_" + encodeURIComponent(item2));
      const response = await fetch(text);
      const jsonResult = await response.json();
      if (!jsonResult.results || jsonResult.results.length === 0) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ These emojis cannot be mixed! Try different ones.",
          },
          sendOptions,
        );
        return;
      }
      const url = jsonResult.results[0].url;
      const joinedPath = path.join(process.cwd(), "tmp");
      if (!fs.existsSync(joinedPath)) {
        fs.mkdirSync(joinedPath, {
          recursive: true,
        });
      }
      const replaced = path.join(joinedPath, "temp_" + Date.now() + ".png").replace(/\\/g, "/");
      const replaced2 = path
        .join(joinedPath, "sticker_" + Date.now() + ".webp")
        .replace(/\\/g, "/");
      const response2 = await fetch(url);
      const fromResult = Buffer.from(await response2.arrayBuffer());
      fs.writeFileSync(replaced, fromResult);
      const command =
        'ffmpeg -i "' +
        replaced +
        '" -vf "scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000" ' +
        ('"' + replaced2 + '"');
      await new Promise((resolve, reject) => {
        exec(command, (arg2) => {
          if (arg2) {
            console.error("FFmpeg error:", arg2);
            reject(arg2);
          } else {
            resolve(undefined);
          }
        });
      });
      if (!fs.existsSync(replaced2)) {
        throw new Error("Sticker creation failed");
      }
      const fileContents = fs.readFileSync(replaced2);
      const options = {
        sticker: fileContents,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options, sendOptions);
      try {
        fs.unlinkSync(replaced);
        fs.unlinkSync(replaced2);
      } catch (err) {
        console.error("Temp cleanup error:", err);
      }
    } catch (err) {
      console.error("Error in emojimix command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to mix emojis!\n\n📌 Example:\n.emojimix 😎+🥰",
        },
        sendOptions,
      );
    }
  },
};
