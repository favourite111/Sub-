// Powered by Mr Frank
const config = require("../config.js");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
module.exports = {
  command: "gitclone",
  aliases: ["githubdl", "clone", "gitdl"],
  category: "download",
  description: "Download a GitHub repository as zip",
  usage: ".gitclone <url> OR <username> <repo>",
  async handler(sock, msg, length, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const content = {
      text: "⏳",
      key: msg.key,
    };
    const options = {
      react: content,
    };
    await sock.sendMessage(chatId, options);
    if (!length || length.length === 0) {
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
      const content3 = {
        text:
          "╭━━━〔 *📦 GITHUB CLONER* 〕━━━┈\n┃\n┃ 🌟 *Please provide a GitHub URL or username and repository name.*\n┃\n┣━━━〔 *📋 USAGE EXAMPLES* 〕━━━┈\n┃\n┃ • *.gitclone https://github.com/mrfr8nk/SUBZERO-MD*\n┃ • *.gitclone mrfr8nk SUBZERO-MD*\n┃\n┣━━━〔 *ℹ️ INFO* 〕━━━┈\n┃\n┃ Downloads the repository as a ZIP file\n┃ Supports both main and master branches\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(chatId, content3, sendOptions);
    }
    let text2 = "";
    let text3 = "";
    let text4 = "main";
    if (length[0].startsWith("http")) {
      const replaced = length[0].replace(/\.git$/, "");
      const parts = replaced.split("/");
      text3 = parts[parts.length - 1];
      text2 = replaced;
      if (!text2.endsWith("/")) {
        text2 += "/";
      }
      text2 += "archive/refs/heads/main.zip";
    } else if (length.length >= 2) {
      const value = length[0];
      const value2 = length[1];
      text3 = value2;
      text2 = "https://github.com/" + value + "/" + value2 + "/archive/refs/heads/main.zip";
    } else {
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
      const content3 = {
        text: "❌ *Missing repository info.*\n\nUse: .gitclone mrfr8nk SUBZERO-MD\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(chatId, content3, sendOptions);
    }
    const sendOptions = {
      quoted: msg,
    };
    const sentMessage = await sock.sendMessage(
      chatId,
      {
        text:
          "📦 *GitHub Cloner*\n\n" +
          ("📁 *Repository:* " + text3 + "\n") +
          ("🌿 *Branch:* " + text4 + "\n\n") +
          "⏱️ Preparing download...",
      },
      sendOptions,
    );
    try {
      const options2 = {
        url: text2,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          document: options2,
          fileName: text3 + ".zip",
          mimetype: "application/zip",
          caption:
            "✅ *Download Ready*\n\n" +
            ("📁 *Repository:* " + text3 + "\n") +
            ("🌿 *Branch:* " + text4 + "\n") +
            ("🔗 *URL:* " + length[0] + "\n\n") +
            ("> " + footer),
          contextInfo: {
            externalAdReply: {
              title: "📦 GITHUB CLONER",
              body: "" + text3,
              thumbnailUrl: text,
              mediaType: 1,
              sourceUrl: length[0].startsWith("http")
                ? length[0]
                : "https://github.com/" + length[0] + "/" + length[1],
              renderLargerThumbnail: false,
              showAdAttribution: false,
            },
          },
        },
        sendOptions2,
      );
      const options3 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options3);
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options4 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options4);
    } catch (err) {
      console.error("Git clone error:", err);
      if (text4 === "main") {
        try {
          text4 = "master";
          const replaced = text2.replace("main.zip", "master.zip");
          const options2 = {
            url: replaced,
          };
          const sendOptions2 = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              document: options2,
              fileName: text3 + ".zip",
              mimetype: "application/zip",
              caption:
                "✅ *Download Ready*\n\n" +
                ("📁 *Repository:* " + text3 + "\n") +
                ("🌿 *Branch:* " + text4 + "\n") +
                ("🔗 *URL:* " + length[0] + "\n\n") +
                ("> " + footer),
              contextInfo: {
                externalAdReply: {
                  title: "📦 GITHUB CLONER",
                  body: "" + text3,
                  thumbnailUrl: text,
                  mediaType: 1,
                  sourceUrl: length[0].startsWith("http")
                    ? length[0]
                    : "https://github.com/" + length[0] + "/" + length[1],
                  renderLargerThumbnail: false,
                  showAdAttribution: false,
                },
              },
            },
            sendOptions2,
          );
          const options3 = {
            delete: sentMessage.key,
          };
          await sock.sendMessage(chatId, options3);
          const content2 = {
            text: "✅",
            key: msg.key,
          };
          const options4 = {
            react: content2,
          };
          await sock.sendMessage(chatId, options4);
          return;
        } catch (err2) {
          console.error("Both main and master failed:", err2);
        }
      }
      const options2 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options2);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options3 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options3);
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "❌ *Failed to fetch repository*\n\nPlease make sure the repository exists and is public.\n\n🔗 *Example:* https://github.com/mrfr8nk/SUBZERO-MD\n\n" +
            ("> " + footer),
        },
        sendOptions2,
      );
    }
  },
};
