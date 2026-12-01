// Powered by Mr Frank
const config = require("../config.js");
const commandHandler = require("../utils/commandHandler.js");
const lightweightStore = require("../utils/lightweight_store.js");
const path = require("path");
const fs = require("fs");
const os = require("os");
const items = [
  "https://media.mrfrankofc.gleeze.com/media/subzero/sublogo.png",
  "https://files.catbox.moe/2o58kj.jpg",
  "https://media.mrfrankofc.gleeze.com/media/subzero/sublogo.png",
];
function mathHelper() {
  const number = Math.floor(process.uptime());
  const number2 = Math.floor(number / 3600);
  const number3 = Math.floor((number % 3600) / 60);
  const number4 = number % 60;
  return number2 + "h " + number3 + "m " + number4 + "s";
}
function mathHelper2() {
  const formatted = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1);
  const number = Math.round(os.totalmem() / 1024 / 1024);
  return formatted + "MB / " + number + "MB";
}
const fromCharCodeResult = String.fromCharCode(8206);
const repeatResult = fromCharCodeResult.repeat(4001);
const pollMessage = {
  key: {
    remoteJid: "status@broadcast",
    participant: "0@s.whatsapp.net",
  },
  message: {
    newsletterAdminInviteMessage: {
      newsletterJid: "120363404082008434@newsletter",
      newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕𝟕",
      caption: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐕𝟕 — Smart Automation",
      inviteExpiration: 0,
    },
  },
};
function fn(arg, arg2, arg3) {
  let text = "";
  text += "╭──⌈ ```" + arg3.bot + "``` ⌋\n";
  text += "┃ ◆ *Prefix*   : [ " + arg3.prefixes + " ]\n";
  text += "┃ ◆ *Mode*     : " + arg3.mode + "\n";
  text += "┃ ◆ *Version*  : v" + arg3.version + "\n";
  text += "┃ ◆ *Uptime*   : " + arg3.uptime + "\n";
  text += "┃ ◆ *RAM*      : " + arg3.ram + "\n";
  text += "┃ ◆ *Commands* : " + arg3.total + "\n";
  text += "┃ ◆ *Developer* : Mr Frank OFC\n";
  text += "╰────────────────────────\n";
  text += "\n> 𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕𝟕\n";
  text += repeatResult;
  for (const [item, item2] of arg) {
    if (!item2 || item2.length === 0) {
      continue;
    }
    text += "\n╭─⊷ *" + item.toUpperCase() + "*\n│\n";
    for (const value of item2) {
      text += "│  • " + arg2 + value + "\n";
    }
    text += "╰─⊷\n";
  }
  text += "\n╭─⊷ *🌐 SUPPORT*\n";
  text += "│  • " + arg3.repo + "\n";
  text += "╰─⊷\n";
  text += "\n> 𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐁𝐘 𝐌𝐑 𝐅𝐑𝐀𝐍𝐊";
  return text;
}
module.exports = {
  command: "menu",
  aliases: ["help", "commands", "h", "list"],
  category: "general",
  description: "Show all SubZero V7 commands",
  usage: ".menu [command]",
  async handler(sock, msg, length, arg) {
    const { chatId, channelInfo } = arg;
    const value = config.prefixes[0];
    const joinedPath = path.join(process.cwd(), "assets/thumb.png");
    const content = {
      text: "⏳",
      key: msg.key,
    };
    const options = {
      react: content,
    };
    sock.sendMessage(chatId, options).catch(() => {});
    async function fileHelper() {
      try {
        const getSettingResult = await lightweightStore.getSetting("global", "menuImage");
        if (getSettingResult?.url) {
          const match =
            getSettingResult.url.match(/\.(mp4|mov|mkv|avi|webm)(\?|$)/i) ||
            getSettingResult.type === "video";
          const options2 = {
            type: match ? "video" : "image",
            url: getSettingResult.url,
          };
          return options2;
        }
      } catch (err) {}
      if (fs.existsSync(joinedPath)) {
        const options2 = {
          type: "image",
          url: joinedPath,
        };
        return options2;
      }
      const value2 = items[Math.floor(Math.random() * items.length)];
      const options2 = {
        type: "image",
        url: value2,
      };
      return options2;
    }
    const options2 = {
      forwardingScore: 1,
      isForwarded: true,
      forwardedNewsletterMessageInfo: {
        newsletterJid: "120363404082008434@newsletter",
        newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕𝟕",
        serverMessageId: 143,
      },
    };
    try {
      if (length.length) {
        const lower = length[0].toLowerCase();
        let cached = commandHandler.commands.get(lower);
        if (!cached && commandHandler.aliases.has(lower)) {
          const cached2 = commandHandler.aliases.get(lower);
          cached = commandHandler.commands.get(cached2);
        }
        if (!cached) {
          const content2 = {
            text: "❌",
            key: msg.key,
          };
          const options3 = {
            react: content2,
          };
          await sock.sendMessage(chatId, options3);
          const content3 = {
            text:
              '❌ Command *"' +
              length[0] +
              '"* not found.\n\nUse *' +
              value +
              "menu* to see all commands.",
            ...channelInfo,
          };
          const sendOptions = {
            quoted: msg,
          };
          return sock.sendMessage(chatId, content3, sendOptions);
        }
        const text =
          "⟣──────────────────⟢\n*📌 COMMAND INFO — SubZero V7*\n⟣──────────────────⟢\n\n⚡ *Command:* " +
          value +
          cached.command +
          "\n📝 *Desc:* " +
          (cached.description || "No description") +
          "\n📖 *Usage:* " +
          (cached.usage || "" + value + cached.command) +
          "\n🏷️ *Category:* " +
          (cached.category || "misc") +
          "\n🔖 *Aliases:* " +
          (cached.aliases?.length
            ? cached.aliases.map((item2) => value + item2).join(", ")
            : "None") +
          "\n\n⟣──────────────────⟢\n> 𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕𝟕";
        const content2 = {
          text: "✅",
          key: msg.key,
        };
        const options3 = {
          react: content2,
        };
        await sock.sendMessage(chatId, options3);
        const value2 = await fileHelper();
        const sendOptions = {
          quoted: pollMessage,
        };
        return sock.sendMessage(
          chatId,
          value2
            ? {
                [value2.type]: {
                  url: value2.url,
                },
                caption: text,
                contextInfo: options2,
              }
            : {
                text,
                ...channelInfo,
              },
          sendOptions,
        );
      }
      const [resolvedPath, item] = await Promise.all([
        Promise.resolve(
          fn(commandHandler.categories, value, {
            bot: config.botName || "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃",
            prefixes: config.prefixes.join(", "),
            mode: config.MODE || "public",
            ram: mathHelper2(),
            version: config.version || "7.0.0",
            uptime: mathHelper(),
            total: commandHandler.commands.size,
            repo: config.repoLink || "https://github.com/mrfrankofcc/SUBZERO-MD",
          }),
        ),
        fileHelper(),
      ]);
      const options3 = {
        ...channelInfo,
        ...(item
          ? {
              [item.type]: {
                url: item.url,
              },
            }
          : {}),
      };
      options3.caption = resolvedPath;
      options3.contextInfo = options2;
      const sendOptions = {
        quoted: pollMessage,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options4 = {
        react: content2,
      };
      sock.sendMessage(chatId, options4).catch(() => {});
    } catch (err) {
      console.error("Menu plugin error:", err);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options3 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options3);
      try {
        const value2 = fn(commandHandler.categories, value, {
          bot: config.botName || "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃",
          prefixes: config.prefixes.join(", "),
          mode: config.MODE || "public",
          ram: mathHelper2(),
          version: config.version || "7.0.0",
          uptime: mathHelper(),
          total: commandHandler.commands.size,
          repo: config.repoLink || "https://github.com/mrfrankofcc/SUBZERO-MD",
        });
        const value3 = await fileHelper();
        const options4 = {
          ...channelInfo,
          ...(value3
            ? {
                [value3.type]: {
                  url: value3.url,
                },
              }
            : {}),
        };
        options4.caption = value2;
        options4.contextInfo = options2;
        const sendOptions = {
          quoted: pollMessage,
        };
        await sock.sendMessage(chatId, options4, sendOptions);
      } catch (err2) {}
    }
  },
};
