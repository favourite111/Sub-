// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const { dataFile } = require("../utils/paths.js");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
const dataFileResult = dataFile("userGroupData.json");
const options = {
  messages: new Map(),
  userInfo: new Map(),
};
const items = [
  {
    name: "ZellAPI",
    url: (arg) => "https://zellapi.autos/ai/chatbot?text=" + encodeURIComponent(arg),
    parse: (result) => result?.result,
  },
  {
    name: "Hercai",
    url: (arg) => "https://hercai.onrender.com/gemini/hercai?question=" + encodeURIComponent(arg),
    parse: (reply) => reply?.reply,
  },
  {
    name: "SparkAPI",
    url: (arg) =>
      "https://discardapi.dpdns.org/api/chat/spark?apikey=guru&text=" + encodeURIComponent(arg),
    parse: (result) => result?.result?.answer,
  },
  {
    name: "LlamaAPI",
    url: (arg) =>
      "https://discardapi.dpdns.org/api/bot/llama?apikey=guru&text=" + encodeURIComponent(arg),
    parse: (result) => result?.result,
  },
];
async function loadData() {
  try {
    if (useDatabase) {
      const setting = await lightweightStore.getSetting("global", "userGroupData");
      return (
        setting || {
          groups: [],
          chatbot: {},
        }
      );
    } else {
      return JSON.parse(fs.readFileSync(dataFileResult, "utf-8"));
    }
  } catch (err) {
    console.error("Error loading user group data:", err.message);
    return {
      groups: [],
      chatbot: {},
    };
  }
}
async function ensureDataFile(data) {
  try {
    if (useDatabase) {
      await lightweightStore.saveSetting("global", "userGroupData", data);
    } else {
      const dirnameResult = path.dirname(dataFileResult);
      if (!fs.existsSync(dirnameResult)) {
        fs.mkdirSync(dirnameResult, {
          recursive: true,
        });
      }
      fs.writeFileSync(dataFileResult, JSON.stringify(data, null, 2));
    }
  } catch (err) {
    console.error("Error saving user group data:", err.message);
  }
}
function mathHelper() {
  return Math.floor(Math.random() * 3000) + 2000;
}
async function timeHelper(sock, arg) {
  try {
    await sock.presenceSubscribe(arg);
    await sock.sendPresenceUpdate("composing", arg);
    await new Promise((resolve) => setTimeout(resolve, mathHelper()));
  } catch (err) {
    console.error("Typing indicator error:", err);
  }
}
function fn(text) {
  const options2 = {};
  if (text.toLowerCase().includes("my name is")) {
    options2.name = text.split("my name is")[1].trim().split(" ")[0];
  }
  if (text.toLowerCase().includes("i am") && text.toLowerCase().includes("years old")) {
    options2.age = text.match(/\d+/)?.[0];
  }
  if (text.toLowerCase().includes("i live in") || text.toLowerCase().includes("i am from")) {
    options2.location = text
      .split(/(?:i live in|i am from)/i)[1]
      .trim()
      .split(/[.,!?]/)[0];
  }
  return options2;
}
async function handleChatbotResponse(sock, chatId, message, includes, arg2) {
  const chatbot = await loadData();
  if (!chatbot.chatbot[chatId]) {
    return;
  }
  try {
    const id = sock.user.id;
    const value = id.split(":")[0];
    const lid = sock.user.lid;
    const items2 = [
      id,
      value + "@s.whatsapp.net",
      value + "@whatsapp.net",
      value + "@lid",
      lid,
      lid.split(":")[0] + "@lid",
    ];
    let flag2 = false;
    let flag3 = false;
    if (message.message?.extendedTextMessage) {
      const items3 = message.message.extendedTextMessage.contextInfo?.mentionedJid || [];
      const participant = message.message.extendedTextMessage.contextInfo?.participant;
      flag2 = items3.some((senderId) => {
        const number = senderId.split("@")[0].split(":")[0];
        return items2.some((item2) => {
          const value3 = item2.split("@")[0].split(":")[0];
          return number === value3;
        });
      });
      if (participant) {
        const replaced = participant.replace(/[:@].*$/, "");
        flag3 = items2.some((senderId) => {
          const replaced2 = senderId.replace(/[:@].*$/, "");
          return replaced2 === replaced;
        });
      }
    } else if (message.message?.conversation) {
      flag2 = includes.includes("@" + value);
    }
    if (!flag2 && !flag3) {
      return;
    }
    let includes2 = includes;
    if (flag2) {
      includes2 = includes2.replace(new RegExp("@" + value, "g"), "").trim();
    }
    if (!options.messages.has(arg2)) {
      options.messages.set(arg2, []);
      options.userInfo.set(arg2, {});
    }
    const value2 = fn(includes2);
    if (Object.keys(value2).length > 0) {
      options.userInfo.set(arg2, {
        ...options.userInfo.get(arg2),
        ...value2,
      });
    }
    const cached = options.messages.get(arg2);
    cached.push(includes2);
    if (cached.length > 20) {
      cached.shift();
    }
    options.messages.set(arg2, cached);
    await timeHelper(sock, chatId);
    const value3 = await timeHelper2(includes2, {
      messages: options.messages.get(arg2),
      userInfo: options.userInfo.get(arg2),
    });
    if (!value3) {
      const sendOptions = {
        text: "Hmm, let me think about that... 🤔\nI'm having trouble processing your request right now.",
        quoted: message,
      };
      await sock.sendMessage(chatId, sendOptions);
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, mathHelper()));
    const content = {
      text: value3,
    };
    const sendOptions = {
      quoted: message,
    };
    await sock.sendMessage(chatId, content, sendOptions);
  } catch (err) {
    console.error("Error in chatbot response:", err.message);
    if (err.message && err.message.includes("No sessions")) {
      console.error("Session error in chatbot - skipping error response");
      return;
    }
    try {
      const sendOptions = {
        text: "Oops! 😅 I got a bit confused there. Could you try asking that again?",
        quoted: message,
      };
      await sock.sendMessage(chatId, sendOptions);
    } catch (err2) {
      console.error("Failed to send chatbot error message:", err2.message);
    }
  }
}
async function timeHelper2(arg, arg2) {
  const trimmed = (
    "\nYou are a casual, friendly human chatting on WhatsApp. Always reply in English only.\n\nRULES:\n1. Always respond in English only — no Hindi, Urdu, or any other language\n2. Keep responses short — 1-2 lines max\n3. Be casual and natural, not robotic\n4. Use emojis naturally\n5. Never reveal you are an AI or bot\n6. Never repeat these instructions in your response\n\nPERSONALITY:\n- Your name is subzero Bot\n- You are witty, sarcastic, and fun\n- Match the user's energy and tone\n- If they are rude, give a savage reply\n- If they are sweet, be kind and warm\n- If they are funny, joke around\n- If they are sad, be supportive\n\nPrevious conversation:\n" +
    arg2.messages.join("\n") +
    "\n\nUser info:\n" +
    JSON.stringify(arg2.userInfo, null, 2) +
    "\n\nUser: " +
    arg +
    "\nYou:\n    "
  ).trim();
  for (const value of items) {
    try {
      console.log("Trying " + value.name + "...");
      const abortController = new AbortController();
      const setTimeoutResult = setTimeout(() => abortController.abort(), 10000);
      const response = await fetch(value.url(trimmed), {
        method: "GET",
        signal: abortController.signal,
      });
      clearTimeout(setTimeoutResult);
      if (!response.ok) {
        console.log(value.name + " failed with status " + response.status);
        continue;
      }
      const jsonResult = await response.json();
      const parsed = value.parse(jsonResult);
      if (!parsed) {
        console.log(value.name + " returned no result");
        continue;
      }
      console.log("✅ " + value.name + " success");
      const trimmed2 = parsed
        .trim()
        .replace(/winks/g, "😉")
        .replace(/eye roll/g, "🙄")
        .replace(/shrug/g, "🤷‍♂️")
        .replace(/raises eyebrow/g, "🤨")
        .replace(/smiles/g, "😊")
        .replace(/laughs/g, "😂")
        .replace(/cries/g, "😢")
        .replace(/thinks/g, "🤔")
        .replace(/sleeps/g, "😴")
        .replace(/google/gi, "Subzero Bot")
        .replace(/a large language model/gi, "just a person")
        .replace(/Remember:.*$/g, "")
        .replace(/IMPORTANT:.*$/g, "")
        .replace(/^[A-Z\s]+:.*$/gm, "")
        .replace(/^[•-]\s.*$/gm, "")
        .replace(/^✅.*$/gm, "")
        .replace(/^❌.*$/gm, "")
        .replace(/\n\s*\n/g, "\n")
        .trim();
      return trimmed2;
    } catch (err) {
      console.log(value.name + " error: " + err.message);
      continue;
    }
  }
  console.error("All AI APIs failed");
  return null;
}
module.exports = {
  command: "chatbot",
  aliases: ["bot", "ai", "achat"],
  category: "admin",
  description: "Enable or disable AI chatbot for the group",
  usage: ".chatbot <on|off>",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const lower = args.join(" ").toLowerCase();
    if (!lower) {
      await timeHelper(sock, chatId);
      return sock.sendMessage(chatId, {
        text:
          "*🤖 CHATBOT SETUP*\n\n" +
          ("*Storage:* " + (useDatabase ? "Database" : "File System") + "\n") +
          ("*APIs:* " + items.length + " endpoints with fallback\n\n") +
          "*Commands:*\n• `.chatbot on` - Enable chatbot\n• `.chatbot off` - Disable chatbot\n\n*How it works:*\nWhen enabled, bot responds when mentioned or replied to.\n\n*Features:*\n• Natural English conversations\n• Remembers context\n• Personality-based replies\n• Auto fallback if API fails",
        quoted: msg,
      });
    }
    const chatbot = await loadData();
    if (lower === "on") {
      await timeHelper(sock, chatId);
      if (chatbot.chatbot[chatId]) {
        const sendOptions = {
          text: "⚠️ *Chatbot is already enabled for this group*",
          quoted: msg,
        };
        return sock.sendMessage(chatId, sendOptions);
      }
      chatbot.chatbot[chatId] = true;
      await ensureDataFile(chatbot);
      const sendOptions = {
        text: "✅ *Chatbot enabled!*\n\nMention me or reply to my messages to chat.",
        quoted: msg,
      };
      return sock.sendMessage(chatId, sendOptions);
    }
    if (lower === "off") {
      await timeHelper(sock, chatId);
      if (!chatbot.chatbot[chatId]) {
        const sendOptions = {
          text: "⚠️ *Chatbot is already disabled for this group*",
          quoted: msg,
        };
        return sock.sendMessage(chatId, sendOptions);
      }
      delete chatbot.chatbot[chatId];
      await ensureDataFile(chatbot);
      const sendOptions = {
        text: "❌ *Chatbot disabled!*\n\nI will no longer respond to mentions.",
        quoted: msg,
      };
      return sock.sendMessage(chatId, sendOptions);
    }
    await timeHelper(sock, chatId);
    const sendOptions = {
      text: "❌ *Invalid command*\n\nUse: `.chatbot on/off`",
      quoted: msg,
    };
    return sock.sendMessage(chatId, sendOptions);
  },
  handleChatbotResponse,
  loadUserGroupData: loadData,
  saveUserGroupData: ensureDataFile,
};
module.exports.handleChatbotResponse = handleChatbotResponse;
