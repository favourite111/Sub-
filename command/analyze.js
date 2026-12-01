// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const { exec } = require("child_process");
const { promisify } = require("util");
const { getBin } = require("../utils/compile.js");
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
        caption: "📈 Result too large for WhatsApp, sent as file.",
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
  command: "analyze",
  aliases: ["textanalyze", "textanalyser", "analyse", "readability"],
  category: "utility",
  description: "Deep text analysis: reading level, sentiment, word stats (C++ powered)",
  usage: ".analyze <text or reply to any message/file>",
  async handler(sock, quoted, args, arg) {
    const { chatId, channelInfo } = arg;
    const getBinResult = getBin("analyze");
    if (!fs.existsSync(getBinResult)) {
      const content = {
        text: "❌ Analyze binary not available on this server (g++ not installed or not yet compiled).",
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
          text: "📈 *Text Analyzer*\n\n*Usage:* `.analyze <paste any text>`\n\n*Or reply to:*\n• Any text message\n• A .txt or document file\n\n*Output includes:*\n📊 Word/sentence/paragraph count\n📖 Flesch Reading Ease score & level\n😊 Sentiment analysis (positive/negative/neutral)\n⏱️ Reading time estimate\n🏆 Top 20 keywords",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    const content = {
      text: "🔍 Analyzing...",
      ...channelInfo,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    const joinedPath = path.join(process.cwd(), "temp");
    fs.mkdirSync(joinedPath, {
      recursive: true,
    });
    const now = Date.now();
    try {
      let trim;
      if (flag && value) {
        const options = {
          documentMessage: value.documentMessage,
        };
        const options2 = {
          message: options,
        };
        const options22 = options2;
        const downloadMediaMessageResult = await downloadMediaMessage(options22, "buffer", {});
        const joinedPath2 = path.join(joinedPath, "analyze_in_" + now + ".txt");
        fs.writeFileSync(joinedPath2, downloadMediaMessageResult);
        const promisifyResultResult = await promisifyResult(
          '"' + getBinResult + '" --file "' + joinedPath2 + '"',
          {
            timeout: 30000,
          },
        );
        trim = promisifyResultResult.stdout;
        try {
          fs.unlinkSync(joinedPath2);
        } catch {}
      } else {
        const joinedPath2 = path.join(joinedPath, "analyze_in_" + now + ".txt");
        fs.writeFileSync(joinedPath2, text2);
        const promisifyResultResult = await promisifyResult(
          '"' + getBinResult + '" --file "' + joinedPath2 + '"',
          {
            timeout: 30000,
          },
        );
        trim = promisifyResultResult.stdout;
        try {
          fs.unlinkSync(joinedPath2);
        } catch {}
      }
      const parsed = JSON.parse(trim.trim());
      const callback = (arg2) => {
        const number = Math.round(arg2 / 10);
        return "█".repeat(number) + "░".repeat(10 - number);
      };
      const callbackResult = callback(parsed.flesch_score / 10);
      const value2 =
        parsed.sentiment_score >= 0
          ? "🟢".repeat(Math.min(5, Math.round(parsed.sentiment_score / 20)))
          : "🔴".repeat(Math.min(5, Math.round(Math.abs(parsed.sentiment_score) / 20)));
      const value3 = parsed.top_words?.length
        ? parsed.top_words
            .slice(0, 15)
            .map(
              (item, item2) =>
                String(item2 + 1).padStart(2) +
                ". " +
                item.word.padEnd(15) +
                " " +
                item.count +
                "x",
            )
            .join("\n")
        : "N/A";
      const value4 =
        "📈 *Text Analysis Report*\n\n━━━━━━ 📊 Counts ━━━━━━\n" +
        ("📖 *Words:* " +
          parsed.total_words?.toLocaleString() +
          " (" +
          parsed.unique_words?.toLocaleString() +
          " unique)\n") +
        ("📝 *Characters:* " +
          parsed.total_chars?.toLocaleString() +
          " (" +
          parsed.chars_no_spaces?.toLocaleString() +
          " no spaces)\n") +
        ("📜 *Sentences:* " + parsed.sentences + "\n") +
        ("📄 *Paragraphs:* " + parsed.paragraphs + "\n") +
        ("🔤 *Syllables:* " + parsed.syllables?.toLocaleString() + "\n") +
        ("📏 *Avg word length:* " + parsed.avg_word_length + " chars\n") +
        ("📐 *Avg sentence length:* " + parsed.avg_sentence_length + " words\n") +
        ("🔠 *Complex words (>6 chars):* " + parsed.long_words + "\n\n") +
        "━━━━━━ 📖 Readability ━━━━━━\n" +
        ("📊 *Flesch Score:* " + parsed.flesch_score + "/100\n") +
        (callbackResult + "\n") +
        ("🎓 *Reading Level:* " + parsed.reading_level + "\n") +
        ("⏱️ *Reading Time:* " + parsed.reading_time + "\n\n") +
        "━━━━━━ 😊 Sentiment ━━━━━━\n" +
        ((value2 || "⬜⬜⬜⬜⬜") + "\n") +
        ("🎭 *Overall:* " + parsed.sentiment + "\n") +
        ("✅ *Positive words:* " + parsed.positive_words + "\n") +
        ("❌ *Negative words:* " + parsed.negative_words + "\n\n") +
        "━━━━━━ 🏆 Top Keywords ━━━━━━\n" +
        ("```\n" + value3 + "\n```");
      await sendHelper(sock, chatId, channelInfo, quoted, value4, "analysis_" + now + ".txt");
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
