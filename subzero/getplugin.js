// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
module.exports = {
  command: "inspect",
  aliases: ["cat", "readcode", "getplugin"],
  category: "owner",
  description: "Read the source code of a specific plugin",
  usage: ".inspect [plugin_name]",
  ownerOnly: true,
  async handler(sock, msg, args, arg) {
    const remoteJid = msg.key.remoteJid;
    const arg2 = args[0];
    if (!arg2) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        remoteJid,
        {
          text: "Which plugin do you want to inspect?\n\n*Examples:*\n- .inspect ping\n- .inspect ping.ts\n- .inspect ping.js",
        },
        sendOptions,
      );
    }
    try {
      const replaced = arg2.replace(/\.(ts|js)$/, "");
      let filePath;
      let fileName;
      if (arg2.endsWith(".js")) {
        filePath = path.join(process.cwd(), "dist", "subzero", replaced + ".js");
        fileName = replaced + ".js";
      } else {
        filePath = path.join(process.cwd(), "subzero", replaced + ".ts");
        fileName = replaced + ".ts";
        if (!fs.existsSync(filePath)) {
          filePath = path.join(process.cwd(), "dist", "subzero", replaced + ".js");
          fileName = replaced + ".js";
        }
      }
      if (!fs.existsSync(filePath)) {
        const content = {
          text: '❌ Plugin "' + replaced + '" not found.',
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(remoteJid, content, sendOptions);
      }
      const fileContents = fs.readFileSync(filePath, "utf8");
      const text = "💻 *SOURCE CODE: " + fileName + "*\n\n```javascript\n" + fileContents + "\n```";
      if (text.length > 4000) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          remoteJid,
          {
            document: Buffer.from(fileContents),
            fileName,
            mimetype: "text/javascript",
            caption: "📄 Code for *" + fileName + "* (File too large for text message)",
          },
          sendOptions,
        );
      } else {
        const content = {
          text,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(remoteJid, content, sendOptions);
      }
    } catch (err) {
      console.error("Inspect Error:", err);
      await sock.sendMessage(remoteJid, {
        text: "❌ Failed to read the plugin file.",
      });
    }
  },
};
