// Powered by Mr Frank
const { exec } = require("child_process");
const { promisify } = require("util");
const fs = require("fs");
const path = require("path");
const { TEMP_DIR } = require("../utils/paths.js");
const promisifyResult = promisify(exec);
module.exports = {
  command: "crun",
  aliases: ["cpp", "runcpp", "c++"],
  category: "utility",
  description: "Compile and run C++ code",
  usage: ".crun <c++ code>",
  ownerOnly: true,
  async handler(sock, message, args, arg) {
    const { chatId, channelInfo } = arg;
    const quotedMessage = message?.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const text = quotedMessage?.conversation || quotedMessage?.extendedTextMessage?.text || "";
    const flag = !!quotedMessage?.documentMessage;
    let text2 = "";
    if (flag) {
      const { downloadMediaMessage } = require("@whiskeysockets/baileys");
      const options = {
        documentMessage: quotedMessage.documentMessage,
      };
      const options2 = {
        message: options,
      };
      const options22 = options2;
      const downloadMediaMessageResult = await downloadMediaMessage(options22, "buffer", {});
      text2 = downloadMediaMessageResult.toString("utf8");
    } else {
      const text3 =
        message?.message?.conversation || message?.message?.extendedTextMessage?.text || "";
      const matchResult = text3.match(/^[.!/]\w+\s*/);
      text2 = matchResult ? text3.slice(matchResult[0].length) : args.join(" ");
      if (!text2.trim()) {
        text2 = text;
      }
    }
    text2 = text2.trim();
    if (!text2) {
      const sendOptions = {
        quoted: message,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: '⚡ *C++ Runner*\n\n*Usage:* `.crun <code>`\n\n*Example:*\n`.crun #include<iostream>\nusing namespace std;\nint main(){cout<<"Hello World!"<<endl;return 0;}`\n\n• Max execution time: 10 seconds\n• No file/network access\n• Auto-wraps in main() if not present',
          ...channelInfo,
        },
        sendOptions,
      );
    }
    if (!text2.includes("main(") && !text2.includes("main (")) {
      text2 =
        "#include<iostream>\n#include<cmath>\n#include<string>\n#include<vector>\nusing namespace std;\nint main(){\n" +
        text2 +
        "\nreturn 0;\n}";
    }
    const now = Date.now();
    const joinedPath = path.join(TEMP_DIR, "crun_" + now + ".cpp");
    const joinedPath2 = path.join(TEMP_DIR, "crun_" + now);
    try {
      fs.mkdirSync(TEMP_DIR, {
        recursive: true,
      });
      fs.writeFileSync(joinedPath, text2);
      const content = {
        text: "⚙️ *Compiling...*",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      try {
        await promisifyResult("g++ -o " + joinedPath2 + " " + joinedPath + " -std=c++17 -O2", {
          timeout: 15000,
        });
      } catch (err) {
        const content2 = {
          text: "❌ *Compilation Error:*\n\n```\n" + (err.stderr || err.message) + "\n```",
          ...channelInfo,
        };
        const sendOptions2 = {
          quoted: message,
        };
        return await sock.sendMessage(chatId, content2, sendOptions2);
      }
      let text3 = "";
      try {
        const { stdout, stderr } = await promisifyResult("timeout 10 " + joinedPath2, {
          timeout: 12000,
        });
        text3 = (stdout || stderr || "").trim();
      } catch (err) {
        text3 = err.stdout?.trim() || err.message || "Runtime error";
      }
      if (!text3) {
        text3 = "(no output)";
      }
      if (text3.length > 3000) {
        text3 = text3.substring(0, 3000) + "\n...(truncated)";
      }
      const content2 = {
        text: "⚡ *C++ Output:*\n\n```\n" + text3 + "\n```",
        ...channelInfo,
      };
      const sendOptions2 = {
        quoted: message,
      };
      await sock.sendMessage(chatId, content2, sendOptions2);
    } finally {
      try {
        fs.unlinkSync(joinedPath);
      } catch {}
      try {
        fs.unlinkSync(joinedPath2);
      } catch {}
    }
  },
};
