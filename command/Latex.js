// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
const value = config.prefixes[0];
const createResult = axios.create({
  timeout: 60000,
  maxRedirects: 5,
  headers: {
    "Content-Type": "application/json",
    "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36",
  },
});
const text2 = "https://samleuma-texcomp.hf.space/compile";
const count = 104857600;
const cache = new Map();
async function fn(arg) {
  try {
    console.log("Starting LaTeX compilation...");
    console.log("Memory before compile:", process.memoryUsage().heapUsed / 1024 / 1024, "MB");
    const options = {
      code: arg,
    };
    const options2 = {
      responseType: "arraybuffer",
      maxContentLength: count,
      maxBodyLength: count,
    };
    const response = await createResult.post(text2, options, options2);
    console.log("Memory after compile:", process.memoryUsage().heapUsed / 1024 / 1024, "MB");
    if (!response.data || response.data.length === 0) {
      throw new Error("Empty PDF response from compiler");
    }
    return Buffer.from(response.data);
  } catch (err) {
    console.error("LaTeX compilation error:", err);
    if (err.response?.status === 400) {
      throw new Error("Invalid LaTeX syntax. Check your code for errors.");
    } else if (err.response?.status === 500) {
      throw new Error("LaTeX compiler error. Your code may have syntax errors.");
    } else if (err.code === "ECONNABORTED") {
      throw new Error("Compilation timeout. Your LaTeX code may be too complex.");
    } else {
      throw new Error("Failed to compile LaTeX: " + (err.message || "API error"));
    }
  }
}
function mathHelper(arg) {
  if (!arg) {
    return "Unknown";
  }
  const items = ["Bytes", "KB", "MB"];
  const number = Math.floor(Math.log(arg) / Math.log(1024));
  return Math.round((arg / Math.pow(1024, number)) * 100) / 100 + " " + items[number];
}
function fn2() {
  return {
    basic: "\\documentclass{article}\n\\begin{document}\nHello, SubZero MD!\n\\end{document}",
    formatted:
      "\\documentclass{article}\n\\usepackage{amsmath}\n\\usepackage{graphicx}\n\\title{\\textbf{SubZero MD Document}}\n\\author{Mr Frank}\n\\date{\\today}\n\\begin{document}\n\\maketitle\n\n\\section{Introduction}\nThis is a sample document created with \\textbf{SubZero MD} LaTeX compiler.\n\n\\section{Mathematics}\n\\begin{equation}\nE = mc^2\n\\end{equation}\n\n\\section{Conclusion}\nLaTeX makes beautiful documents!\n\\end{document}",
    math: "\\documentclass{article}\n\\usepackage{amsmath}\n\\begin{document}\n\\section*{Math Examples}\nInline math: $E = mc^2$\n\nDisplay math:\n\\[\n\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}\n\\]\n\nEquation with numbering:\n\\begin{equation}\n\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}\n\\end{equation}\n\\end{document}",
  };
}
module.exports = {
  command: "tex",
  aliases: ["latex", "texcompile", "texcomp"],
  category: "tools",
  description: "Compile LaTeX code to PDF",
  usage: ".tex <LaTeX code> or reply to message",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    let trimmed = args.join(" ").trim();
    const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (!trimmed && quotedMessage) {
      trimmed = quotedMessage.conversation || quotedMessage.extendedTextMessage?.text || "";
    }
    if (!trimmed) {
      const value2 = fn2();
      const content = {
        text:
          "╭━━━〔 *📄 LATEX COMPILER* 〕━━━┈\n┃\n┃ 🔬 *Compile LaTeX code to PDF*\n┃\n┣━━━〔 *📋 USAGE* 〕━━━┈\n┃\n┃ • " +
          value +
          "tex <LaTeX code>\n┃ • Reply to code with " +
          value +
          "tex\n┃\n┣━━━〔 *✨ EXAMPLES* 〕━━━┈\n┃\n┃ *1. Basic Document:*\n┃ ```\n" +
          value2.basic +
          "\n```\n┃\n┃ *2. Formatted Document:*\n┃ ```\n" +
          value2.formatted +
          "\n```\n┃\n┃ *3. Math Equations:*\n┃ ```\n" +
          value2.math +
          "\n```\n┃\n┣━━━〔 *📊 LIMITS* 〕━━━┈\n┃\n┃ • Max PDF size: 100 MB\n┃ • Compilation timeout: 60 seconds\n┃\n┣━━━〔 *💡 TIPS* 〕━━━┈\n┃\n┃ • Include \\documentclass{article}\n┃ • Use \\usepackage for packages\n┃ • Wrap in \\begin{document}...\\end{document}\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(chatId, content, sendOptions);
    }
    trimmed = trimmed
      .replace(/```(latex|tex)?\n?/g, "")
      .replace(/```$/g, "")
      .trim();
    if (!trimmed.includes("\\documentclass") && !trimmed.includes("\\begin{document}")) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "❌ *Invalid LaTeX Code*\n\nYour code must include:\n• \\documentclass{article} (or other class)\n• \\begin{document}...\\end{document}\n\n" +
            ("Use `" + value + "tex` without arguments to see examples.\n\n") +
            ("> " + footer),
        },
        sendOptions,
      );
    }
    const content = {
      text: "📄",
      key: msg.key,
    };
    const options = {
      react: content,
    };
    await sock.sendMessage(chatId, options);
    try {
      const content2 = {
        text:
          "╭━━━〔 *📄 COMPILING LATEX* 〕━━━┈\n┃\n┃ ⏳ Please wait while your document is being compiled...\n┃\n┣━━━〔 *📊 STATISTICS* 〕━━━┈\n┃\n┃ 📝 *Code length:* " +
          trimmed.length +
          " characters\n┃ 🔬 *Status:* Processing\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈",
      };
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, content2, sendOptions);
      const length = await fn(trimmed);
      if (!length || length.length === 0) {
        throw new Error("Compilation failed - empty PDF generated");
      }
      const value2 = mathHelper(length.length);
      const date = new Date().toLocaleString();
      const sliceResult = new Date().toISOString().slice(0, 10);
      const options2 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options2);
      const text3 = "SubZero_LaTeX_" + sliceResult + ".pdf";
      const options3 = {
        document: length,
        mimetype: "application/pdf",
        fileName: text3,
        caption:
          "╭━━━〔 *📄 COMPILATION COMPLETE* 〕━━━┈\n┃\n┃ ✅ Successfully compiled to PDF\n┃\n┣━━━〔 *📊 STATISTICS* 〕━━━┈\n┃\n┃ 📝 *Code length:* " +
          trimmed.length +
          " chars\n┃ 📦 *File size:* " +
          value2 +
          "\n┃ 📅 *Generated:* " +
          date +
          "\n┃\n┣━━━〔 *✨ DETAILS* 〕━━━┈\n┃\n┃ • Document compiled successfully\n┃ • Ready to view or share\n┃ • Professional LaTeX formatting\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
          footer,
        contextInfo: {},
      };
      options3.contextInfo.externalAdReply = {};
      options3.contextInfo.externalAdReply.title = "📄 LATEX COMPILER";
      options3.contextInfo.externalAdReply.body = "PDF Size: " + value2;
      options3.contextInfo.externalAdReply.thumbnailUrl = text;
      options3.contextInfo.externalAdReply.mediaType = 1;
      options3.contextInfo.externalAdReply.sourceUrl =
        config.repoLink || "https://github.com/mrfr8nk/SUBZERO-MD";
      options3.contextInfo.externalAdReply.renderLargerThumbnail = false;
      options3.contextInfo.externalAdReply.showAdAttribution = false;
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options3, sendOptions2);
      const content3 = {
        text: "✅",
        key: msg.key,
      };
      const options4 = {
        react: content3,
      };
      await sock.sendMessage(chatId, options4);
    } catch (err) {
      console.error("LaTeX command error:", err);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
      let text3 = "╭━━━〔 *❌ COMPILATION FAILED* 〕━━━┈\n┃\n";
      if (err.message.includes("Invalid LaTeX syntax")) {
        text3 +=
          "┃ *Syntax Error*\n┃ Your LaTeX code contains syntax errors.\n┃\n┃ 💡 *Common Issues:*\n┃ • Missing closing braces { }\n┃ • Unescaped special characters\n┃ • Missing \\end{} statements\n┃ • Undefined commands or packages\n";
      } else if (err.message.includes("timeout")) {
        text3 +=
          "┃ *Timeout Error*\n┃ Compilation took too long.\n┃\n┃ 💡 *Try:*\n┃ • Simplifying your document\n┃ • Removing complex graphics\n┃ • Reducing the number of packages\n";
      } else {
        text3 += "┃ *Error:* " + err.message + "\n";
      }
      text3 +=
        "┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n\n" +
        ("Use `" + value + "tex` without arguments to see examples.\n\n") +
        ("> " + footer);
      const content3 = {
        text: text3,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions);
    }
  },
};
const texhelp = {
  command: "texhelp",
  aliases: ["latexhelp", "texguide"],
  category: "tools",
  description: "Get help and examples for LaTeX compilation",
  usage: ".texhelp",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const formatted = fn2();
      const value2 =
        "╭━━━〔 *📚 LATEX GUIDE* 〕━━━┈\n┃\n┃ 🔬 *LaTeX Compilation Guide*\n┃\n┣━━━〔 *📋 BASIC STRUCTURE* 〕━━━┈\n┃\n┃ Every LaTeX document needs:\n┃ 1. \\documentclass{article}\n┃ 2. \\begin{document}\n┃ 3. Your content\n┃ 4. \\end{document}\n┃\n┣━━━〔 *📦 COMMON PACKAGES* 〕━━━┈\n┃\n┃ • \\usepackage{amsmath} - Math equations\n┃ • \\usepackage{graphicx} - Images\n┃ • \\usepackage{hyperref} - Hyperlinks\n┃ • \\usepackage{geometry} - Page layout\n┃\n┣━━━〔 *✍️ FORMATTING* 〕━━━┈\n┃\n┃ • \\textbf{text} - Bold text\n┃ • \\textit{text} - Italic text\n┃ • \\section{Title} - Section heading\n┃ • \\subsection{Title} - Subsection\n┃\n┣━━━〔 *🧮 MATH MODE* 〕━━━┈\n┃\n┃ • Inline: $E = mc^2$\n┃ • Display: \\[ E = mc^2 \\]\n┃ • Equation: \\begin{equation}...\\end{equation}\n┃\n┣━━━〔 *📝 EXAMPLE* 〕━━━┈\n┃\n┃ ```\n" +
        formatted.formatted +
        "\n```\n┃\n┣━━━〔 *💡 TIPS* 〕━━━┈\n┃\n┃ • Test with simple code first\n┃ • Check for matching braces\n┃ • Use comments with %\n┃ • Keep documents under 100 pages\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
        footer;
      const content = {
        text: value2,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("LaTeX help error:", err);
      const content = {
        text: "❌ Error loading help: " + err.message + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
setInterval(() => {
  const now = Date.now();
  for (const [item, item2] of cache.entries()) {
    if (now - item2.timestamp > 600000) {
      cache.delete(item);
    }
  }
}, 600000);
console.log("✅ LaTeX compiler plugin loaded successfully");
module.exports.texhelp = texhelp;
