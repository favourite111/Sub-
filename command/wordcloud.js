// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const { exec } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const fs = require("fs");
const promisifyResult = promisify(exec);
const count = 60000;
function fn(message) {
  return message?.message?.extendedTextMessage?.contextInfo?.quotedMessage || null;
}
async function sendHelper(sock, arg, arg2, quoted, length, fileName) {
  if (length.length > count) {
    const joinedPath = path.join(process.cwd(), "temp", fileName);
    fs.mkdirSync(path.dirname(joinedPath), {
      recursive: true,
    });
    fs.writeFileSync(joinedPath, length);
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(
      arg,
      {
        document: fs.readFileSync(joinedPath),
        mimetype: "text/plain",
        fileName,
        caption: "📝 Result too large for WhatsApp, sent as file.",
        ...arg2,
      },
      sendOptions,
    );
    try {
      fs.unlinkSync(joinedPath);
    } catch {}
  } else {
    const content = {
      text: length,
      ...arg2,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(arg, content, sendOptions);
  }
}
module.exports = {
  command: "wordcloud",
  aliases: ["wordfreq", "topwords", "wordcount"],
  category: "utility",
  description: "Analyze text and show top 20 most used words with stats",
  usage: ".wordcloud <text or reply to any message/file>",
  async handler(sock, quoted, args, arg) {
    const { chatId, channelInfo } = arg;
    const joinedPath = path.join(process.cwd(), "utils", "wordcloud.py");
    if (!fs.existsSync(joinedPath)) {
      const content = {
        text: "❌ wordcloud.py not found in utils/. Please check installation.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const value = fn(quoted);
    const text = value?.conversation || value?.extendedTextMessage?.text || "";
    const flag = !!value?.documentMessage;
    const text2 = args.join(" ").trim() || text;
    if (!text2 && !flag) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "📝 *Word Cloud Analyzer*\n\n*Usage:*\n`.wordcloud <paste any text here>`\n\n*Or reply to:*\n• Any text message\n• A .txt or document file\n\n*Output includes:*\n📊 Word count, unique words, sentences\n🏆 Top 20 most used words\n⏱️ Reading time estimate\n📖 Lexical diversity score",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    const content = {
      text: "🔍 Analyzing text...",
      ...channelInfo,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    const joinedPath2 = path.join(process.cwd(), "temp");
    fs.mkdirSync(joinedPath2, {
      recursive: true,
    });
    const now = Date.now();
    try {
      let value2;
      if (flag && value) {
        const options = {
          documentMessage: value.documentMessage,
        };
        const options2 = {
          message: options,
        };
        const options22 = options2;
        const downloadMediaMessageResult = await downloadMediaMessage(options22, "buffer", {});
        const joinedPath3 = path.join(joinedPath2, "wc_in_" + now + ".txt");
        fs.writeFileSync(joinedPath3, downloadMediaMessageResult);
        value2 = 'python3 "' + joinedPath + '" --file "' + joinedPath3 + '"';
        const { stdout } = await promisifyResult(value2, {
          timeout: 30000,
        });
        try {
          fs.unlinkSync(joinedPath3);
        } catch {}
        const parsed = JSON.parse(stdout.trim());
        if (parsed.error) {
          const content2 = {
            text: "❌ " + parsed.error,
            ...channelInfo,
          };
          const sendOptions2 = {
            quoted,
          };
          return await sock.sendMessage(chatId, content2, sendOptions2);
        }
        await sendHelper(
          sock,
          chatId,
          channelInfo,
          quoted,
          mathHelper(parsed),
          "wordcloud_" + now + ".txt",
        );
      } else {
        const joinedPath3 = path.join(joinedPath2, "wc_in_" + now + ".txt");
        fs.writeFileSync(joinedPath3, text2);
        value2 = 'python3 "' + joinedPath + '" --file "' + joinedPath3 + '"';
        const { stdout } = await promisifyResult(value2, {
          timeout: 30000,
        });
        try {
          fs.unlinkSync(joinedPath3);
        } catch {}
        const parsed = JSON.parse(stdout.trim());
        if (parsed.error) {
          const content2 = {
            text: "❌ " + parsed.error,
            ...channelInfo,
          };
          const sendOptions2 = {
            quoted,
          };
          return await sock.sendMessage(chatId, content2, sendOptions2);
        }
        await sendHelper(
          sock,
          chatId,
          channelInfo,
          quoted,
          mathHelper(parsed),
          "wordcloud_" + now + ".txt",
        );
      }
    } catch (err) {
      const content2 = {
        text: "❌ Analysis failed: " + err.message,
        ...channelInfo,
      };
      const sendOptions2 = {
        quoted,
      };
      await sock.sendMessage(chatId, content2, sendOptions2);
    }
  },
};
function mathHelper(arg) {
  const callback = (arg2, arg3) => {
    const number = Math.round((arg2 / arg3) * 10);
    return "█".repeat(number) + "░".repeat(10 - number);
  };
  const count2 = arg.top_words?.[0]?.count || 1;
  let text = "";
  if (arg.top_words?.length) {
    text = arg.top_words
      .map(
        (item, item2) =>
          String(item2 + 1).padStart(2, " ") +
          ". " +
          item.word.padEnd(15) +
          " " +
          callback(item.count, count2) +
          " " +
          item.count +
          "x",
      )
      .join("\n");
  }
  return (
    "📝 *Word Cloud Analysis*\n\n━━━━━━ 📊 Stats ━━━━━━\n" +
    ("📖 *Total words:* " + arg.total_words?.toLocaleString() + "\n") +
    ("🔤 *Unique words:* " + arg.unique_words?.toLocaleString() + "\n") +
    ("📝 *Characters:* " + arg.total_chars?.toLocaleString() + "\n") +
    ("📜 *Sentences:* " + arg.sentences + "\n") +
    ("📄 *Paragraphs:* " + arg.paragraphs + "\n") +
    ("⏱️ *Reading time:* " + arg.reading_time + "\n") +
    ("🎯 *Lexical diversity:* " + arg.lexical_diversity + "%\n") +
    ("📏 *Avg word length:* " + arg.avg_word_len + " chars\n\n") +
    "━━━━━━ 🏆 Top Words ━━━━━━\n" +
    ("```\n" + text + "\n```")
  );
}
