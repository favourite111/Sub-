// Powered by Mr Frank
const { promises } = require("fs");
const path = require("path");
module.exports = {
  command: "getfile",
  aliases: ["readfile", "viewfile"],
  category: "owner",
  description: "Read and display file contents from bot directory",
  usage: ".getfile <filename>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    try {
      if (!trimmed) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "*📄 Get File*\n\n*Usage:*\n.getfile <filename>\n\n*Examples:*\n• .getfile index.js\n• .getfile subzero/ping.js\n• .getfile settings.js\n• .getfile package.json",
          },
          sendOptions,
        );
      }
      let joinedPath = path.join(process.cwd(), trimmed);
      try {
        await promises.access(joinedPath);
      } catch {
        const content = {
          text:
            '❌ *File not found!*\n\nNo file named "' +
            trimmed +
            '" exists.\n\n*Tip:* Use relative path from bot root directory.',
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      const fileContents = await promises.readFile(joinedPath, "utf8");
      if (!fileContents || fileContents.length === 0) {
        const content = {
          text: '⚠️ *File is empty*\n\nThe file "' + trimmed + '" has no content.',
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      if (fileContents.length > 60000) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text:
              '❌ *File too large!*\n\nThe file "' +
              trimmed +
              '" is too large to display (' +
              Math.round(fileContents.length / 1024) +
              "KB).\n\n*Limit:* 60KB\n\n*Tip:* Use a file manager or split the file.",
          },
          sendOptions,
        );
      }
      const statResult = await promises.stat(joinedPath);
      const formatted = (statResult.size / 1024).toFixed(2);
      const value = statResult.mtime.toLocaleString();
      const value2 =
        "📄 *File: " +
        trimmed +
        "*\n\n" +
        ("📊 *Size:* " + formatted + " KB\n") +
        ("📅 *Modified:* " + value + "\n") +
        ("📝 *Lines:* " + fileContents.split("\n").length + "\n\n") +
        ("```" + fileContents + "```");
      const content = {
        text: value2,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("GetFile Error:", err);
      const content = {
        text:
          "❌ *Error reading file*\n\n*Error:* " +
          err.message +
          "\n\n*Possible reasons:*\n• File is corrupted\n• No read permissions\n• Invalid file path",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
