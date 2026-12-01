// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
const axios = require("axios");
const items = [
  "https://raw.githubusercontent.com/Mr Frank/Islamic-Database/main/text/random_quotes.txt",
  "https://raw.githubusercontent.com/Mr Frank/Islamic-Database/main/text/motivational_quotes.txt",
  "https://raw.githubusercontent.com/Mr Frank/Islamic-Database/main/text/pickup_quotes.txt",
];
let items2 = [];
let count = 0;
const count2 = 3600000;
async function timeHelper() {
  try {
    if (items2.length > 0 && Date.now() - count < count2) {
      return items2;
    }
    const items3 = [];
    for (const value of items) {
      try {
        const cached = await axios.get(value, {
          timeout: 15000,
        });
        const filtered = cached.data
          .split("\n")
          .map((item) => item.trim())
          .filter((item) => item.length > 10);
        items3.push(...filtered);
      } catch (err) {}
    }
    if (items3.length === 0) {
      return [
        "💎 By SubZero MD - Your WhatsApp Bot",
        "🌟 Stay positive, work hard, make it happen.",
        "✨ Believe in yourself and all that you are.",
        "🚀 The future belongs to those who believe in the beauty of their dreams.",
        "💪 Success is not final, failure is not fatal.",
        "🎯 Dream big, work hard, stay focused.",
        "⭐ Every day is a new beginning.",
        "🌈 Be the reason someone smiles today.",
      ];
    }
    items2 = items3;
    count = Date.now();
    return items3;
  } catch (err) {
    if (items2.length > 0) {
      return items2;
    } else {
      return ["💎 By SubZero MD - Your WhatsApp Bot"];
    }
  }
}
function mathHelper(length) {
  if (!length || length.length === 0) {
    return "💎 By SubZero MD";
  }
  return length[Math.floor(Math.random() * length.length)];
}
async function fn(updateProfileStatus) {
  try {
    const getSettingResult = await lightweightStore.getSetting("global", "autoBio");
    if (!getSettingResult?.enabled) {
      return;
    }
    const value = await timeHelper();
    const value2 = mathHelper(value);
    let value3;
    if (getSettingResult.customBio) {
      value3 = getSettingResult.customBio.replace("{quote}", value2);
    } else {
      value3 = value2 + "\n\n💎 SubZero MD";
    }
    if (value3.length > 139) {
      value3 = value3.substring(0, 136) + "...";
    }
    await updateProfileStatus.updateProfileStatus(value3);
  } catch (err) {}
}
let value = null;
function startAutoBio(arg) {
  if (value) {
    return;
  }
  timeHelper().then(() => {});
  value = setInterval(() => {
    fn(arg);
  }, 600000);
  fn(arg);
}
function fn2() {
  if (value) {
    clearInterval(value);
    value = null;
  }
}
module.exports = {
  command: "setbio",
  aliases: ["autobio", "bio"],
  category: "owner",
  description: "Set custom WhatsApp bio with random quotes",
  usage: ".setbio <on|off|set|reset>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const value2 = args[0]?.toLowerCase();
    try {
      const options = (await lightweightStore.getSetting("global", "autoBio")) || {
        enabled: false,
        customBio: null,
      };
      if (!value2) {
        const length = await timeHelper();
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text:
              "*📝 AUTO BIO SETTINGS*\n\n" +
              ("*Status:* " + (options.enabled ? "✅ Enabled" : "❌ Disabled") + "\n") +
              ("*Custom Bio:* " + (options.customBio ? "Set" : "Default") + "\n") +
              ("*Quotes Loaded:* " + length.length + "\n") +
              "*Update Interval:* Every 10 minute\n\n*Commands:*\n• `.setbio on` - Enable auto bio\n• `.setbio off` - Disable auto bio\n• `.setbio set <text>` - Set custom bio\n• `.setbio reset` - Reset to default bio\n• `.setbio preview` - Preview random quote\n\n*Default Bio:*\n{quote}\n💎 SubZero MD\n\n" +
              ("*Custom Bio:*\n" + (options.customBio || "Not set") + "\n\n") +
              "*Note:* Use `{quote}` in custom bio to insert random quotes.\n\n*Sources:*\n• Famous Quotes\n• Motivational Quotes\n• Pickup Lines",
          },
          sendOptions,
        );
      }
      if (value2 === "preview") {
        const value3 = await timeHelper();
        const value4 = mathHelper(value3);
        const content = {
          text:
            "*📝 Preview Quote*\n\n" +
            value4 +
            "\n\n💎 SubZero MD\n\n_This is how your bio will look with random quotes_",
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      if (value2 === "on") {
        if (options.enabled) {
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(
            chatId,
            {
              text: "⚠️ *Auto bio is already enabled*",
            },
            sendOptions,
          );
        }
        options.enabled = true;
        await lightweightStore.saveSetting("global", "autoBio", options);
        startAutoBio(sock);
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "✅ *Auto bio enabled!*\n\nYour bio will now update every 1 minute with random quotes from:\n• Islamic Quotes\n• Motivational Quotes\n• Pickup Lines",
          },
          sendOptions,
        );
      }
      if (value2 === "off") {
        if (!options.enabled) {
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(
            chatId,
            {
              text: "⚠️ *Auto bio is already disabled*",
            },
            sendOptions,
          );
        }
        options.enabled = false;
        await lightweightStore.saveSetting("global", "autoBio", options);
        fn2();
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ *Auto bio disabled!*\n\nYour bio will no longer auto-update.",
          },
          sendOptions,
        );
      }
      if (value2 === "set") {
        let value3 = null;
        const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        if (quotedMessage) {
          value3 = quotedMessage.conversation || quotedMessage.extendedTextMessage?.text || null;
        } else {
          value3 = args.slice(1).join(" ").trim();
        }
        if (!value3) {
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(
            chatId,
            {
              text: "❌ *Please provide bio text!*\n\n*Usage:*\n• `.setbio set Your bio here`\n• Reply to a message with `.setbio set`\n\n*Tip:* Use `{quote}` to insert random quotes in your bio.",
            },
            sendOptions,
          );
        }
        options.customBio = value3;
        await lightweightStore.saveSetting("global", "autoBio", options);
        if (options.enabled) {
          await fn(sock);
        }
        const content = {
          text:
            "✅ *Custom bio set!*\n\n*Your bio:*\n" +
            value3 +
            "\n\n" +
            (options.enabled
              ? "✅ Auto bio is enabled - Bio updated!"
              : "⚠️ Auto bio is disabled - Use `.setbio on` to enable"),
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      if (value2 === "reset") {
        options.customBio = null;
        await lightweightStore.saveSetting("global", "autoBio", options);
        if (options.enabled) {
          await fn(sock);
        }
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "✅ *Bio reset to default!*\n\n*Default bio:*\n{quote}\n💎 SubZero MD",
          },
          sendOptions,
        );
      }
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "❌ *Invalid command!*\n\nUse `.setbio` to see available options.",
        },
        sendOptions,
      );
    } catch (err) {
      console.error("SetBio Error:", err);
      const content = {
        text: "❌ *Error:* " + err.message,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
  startAutoBio,
  stopAutoBio: fn2,
  updateAutoBio: fn,
};
module.exports.startAutoBio = startAutoBio;
