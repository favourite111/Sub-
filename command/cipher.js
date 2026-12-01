// Powered by Mr Frank
const { getBin } = require("../utils/compile.js");
const { exec } = require("child_process");
const { promisify } = require("util");
const promisifyResult = promisify(exec);
module.exports = {
  command: "cipher",
  aliases: ["encrypt", "decrypt", "encode", "crypt"],
  category: "utility",
  description: "Encrypt or decrypt text using Caesar, Vigenere, or XOR cipher",
  usage: ".cipher <type> <encode|decode> <key> <text>",
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    if (args.length < 4) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "🔐 *Text Cipher*\n\n*Usage:* `.cipher <type> <encode|decode> <key> <text>`\n\n*Cipher types:*\n\n*caesar* — shift letters by a number (key = number)\n• `.cipher caesar encode 13 Hello World`\n• `.cipher caesar decode 13 Uryyb Jbeyq`\n\n*vigenere* — polyalphabetic cipher (key = word)\n• `.cipher vigenere encode SECRET Hello World`\n• `.cipher vigenere decode SECRET Zincs Pgvnu`\n\n*xor* — XOR byte cipher, output is hex (key = any text)\n• `.cipher xor encode mykey Hello`\n• `.cipher xor decode mykey 25090a0e06`",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    const lower = args[0].toLowerCase();
    const lower2 = args[1].toLowerCase();
    const arg2 = args[2];
    const trimmed = args.slice(3).join(" ").trim();
    if (!["caesar", "vigenere", "xor"].includes(lower)) {
      const content = {
        text: "❌ Unknown cipher: *" + lower + "*\nUse: `caesar`, `vigenere`, or `xor`",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    if (!["encode", "decode", "encrypt", "decrypt"].includes(lower2)) {
      const content = {
        text: "❌ Unknown mode: *" + lower2 + "*\nUse: `encode` or `decode`",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    if (!trimmed) {
      const content = {
        text: "❌ No text provided.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    if (lower === "caesar" && isNaN(parseInt(arg2, 10))) {
      const content = {
        text: "❌ Caesar cipher key must be a number (e.g. 13)",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      const getBinResult = getBin("cipher");
      const replaced = trimmed.replace(/"/g, '\\"');
      const replaced2 = arg2.replace(/"/g, '\\"');
      const { stdout, stderr } = await promisifyResult(
        '"' +
          getBinResult +
          '" ' +
          lower +
          " " +
          lower2 +
          ' "' +
          replaced2 +
          '" "' +
          replaced +
          '"',
        {
          timeout: 10000,
        },
      );
      if (stderr && !stdout) {
        const sendOptions = {
          quoted,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ " + stderr.trim(),
            ...channelInfo,
          },
          sendOptions,
        );
      }
      const trimmed2 = stdout.trim();
      const options = {
        caesar: "Caesar",
        vigenere: "Vigenère",
        xor: "XOR",
      };
      const value = lower2 === "encode" || lower2 === "encrypt" ? "🔒 Encrypted" : "🔓 Decrypted";
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "🔐 *" +
            options[lower] +
            " Cipher*\n\n" +
            ("📥 *Input:* `" + trimmed + "`\n") +
            ("🔑 *Key:* `" + arg2 + "`\n") +
            (value + ": `" + trimmed2 + "`"),
          ...channelInfo,
        },
        sendOptions,
      );
    } catch (err) {
      const content = {
        text: "❌ Failed: " + err.message,
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
