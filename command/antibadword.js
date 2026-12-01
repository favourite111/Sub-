// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
async function fn(arg) {
  const setting = await lightweightStore.getSetting(arg, "antibadword");
  return (
    setting || {
      enabled: false,
      words: [],
    }
  );
}
async function fn2(data, arg2) {
  await lightweightStore.saveSetting(data, "antibadword", arg2);
}
async function handleAntiBadwordCommand(sock, chatId, quoted, text) {
  const parts = text.trim().toLowerCase().split(/\s+/);
  const part = parts[0];
  const value = await fn(chatId);
  if (!part || part === "status") {
    const value2 = value.enabled ? "✅ Enabled" : "❌ Disabled";
    const count = value.words?.length || 0;
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(
      chatId,
      {
        text:
          "*Anti-Badword Status*\n\n" +
          ("Status: " + value2 + "\n") +
          ("Blocked Words: " + count + "\n\n") +
          "Use:\n• `.antibadword on` - Enable\n• `.antibadword off` - Disable\n• `.antibadword add <word>` - Add word\n• `.antibadword remove <word>` - Remove word\n• `.antibadword list` - Show all words",
      },
      sendOptions,
    );
    return;
  }
  if (part === "on") {
    value.enabled = true;
    await fn2(chatId, value);
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(
      chatId,
      {
        text: "✅ *Anti-Badword Enabled*\n\nMessages with blocked words will be deleted.",
      },
      sendOptions,
    );
    return;
  }
  if (part === "off") {
    value.enabled = false;
    await fn2(chatId, value);
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(
      chatId,
      {
        text: "❌ *Anti-Badword Disabled*\n\nBadword filter is now inactive.",
      },
      sendOptions,
    );
    return;
  }
  if (part === "add") {
    const trimmed = parts.slice(1).join(" ").toLowerCase().trim();
    if (!trimmed) {
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Please specify a word to add*\n\nExample: `.antibadword add badword`",
        },
        sendOptions,
      );
      return;
    }
    if (!value.words) {
      value.words = [];
    }
    if (value.words.includes(trimmed)) {
      const content = {
        text: '❌ *Word already in list*\n\n"' + trimmed + '" is already blocked.',
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    value.words.push(trimmed);
    await fn2(chatId, value);
    const content = {
      text:
        '✅ *Word Added*\n\nAdded "' +
        trimmed +
        '" to blocked words list.\n\nTotal blocked words: ' +
        value.words.length,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    return;
  }
  if (part === "remove" || part === "delete" || part === "del") {
    const trimmed = parts.slice(1).join(" ").toLowerCase().trim();
    if (!trimmed) {
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Please specify a word to remove*\n\nExample: `.antibadword remove badword`",
        },
        sendOptions,
      );
      return;
    }
    if (!value.words || !value.words.includes(trimmed)) {
      const content = {
        text: '❌ *Word not found*\n\n"' + trimmed + '" is not in the blocked list.',
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    value.words = value.words.filter((item) => item !== trimmed);
    await fn2(chatId, value);
    const content = {
      text:
        '✅ *Word Removed*\n\nRemoved "' +
        trimmed +
        '" from blocked words list.\n\nRemaining blocked words: ' +
        value.words.length,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    return;
  }
  if (part === "list") {
    if (!value.words || value.words.length === 0) {
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "📝 *Blocked Words List*\n\nNo words are currently blocked.\n\nUse `.antibadword add <word>` to add words.",
        },
        sendOptions,
      );
      return;
    }
    const joined = value.words.map((item, item2) => item2 + 1 + ". " + item).join("\n");
    const content = {
      text: "📝 *Blocked Words List*\n\n" + joined + "\n\nTotal: " + value.words.length + " words",
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    return;
  }
  const sendOptions = {
    quoted,
  };
  await sock.sendMessage(
    chatId,
    {
      text: "❌ *Invalid action*\n\nUse:\n• `.antibadword on/off`\n• `.antibadword add <word>`\n• `.antibadword remove <word>`\n• `.antibadword list`",
    },
    sendOptions,
  );
}
async function checkAntiBadword(sock, msg) {
  const remoteJid = msg.key.remoteJid;
  if (!remoteJid.endsWith("@g.us")) {
    return false;
  }
  const value = await fn(remoteJid);
  if (!value.enabled || !value.words || value.words.length === 0) {
    return false;
  }
  const lower = (
    msg.message?.conversation ||
    msg.message?.extendedTextMessage?.text ||
    msg.message?.imageMessage?.caption ||
    msg.message?.videoMessage?.caption ||
    ""
  ).toLowerCase();
  if (!lower) {
    return false;
  }
  for (const toLowerCase of value.words) {
    if (lower.includes(toLowerCase.toLowerCase())) {
      try {
        const options = {
          delete: msg.key,
        };
        await sock.sendMessage(remoteJid, options);
        const content = {
          text: '❌ Message deleted: Contains blocked word "' + toLowerCase + '"',
        };
        await sock.sendMessage(remoteJid, content);
        return true;
      } catch (err) {
        console.error("Error deleting badword message:", err);
      }
      break;
    }
  }
  return false;
}
module.exports = {
  command: "antibadword",
  aliases: ["abw", "badword", "antibad"],
  category: "admin",
  description: "Configure anti-badword filter to delete messages containing inappropriate words",
  usage: ".antibadword <on|off|add|remove|list>",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const joined = args.join(" ");
    try {
      await handleAntiBadwordCommand(sock, chatId, msg, joined);
    } catch (err) {
      console.error("Error in antibadword command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Error processing antibadword command*\n\nPlease try again later.",
        },
        sendOptions,
      );
    }
  },
};
module.exports.handleAntiBadwordCommand = handleAntiBadwordCommand;
module.exports.checkAntiBadword = checkAntiBadword;
