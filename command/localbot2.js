// Powered by Mr Frank
const { dataFile } = require("../utils/paths.js");
const lightweightStore = require("../utils/lightweight_store.js");
const fs = require("fs");
const useDatabase =
  !!process.env.MONGO_URL ||
  !!process.env.POSTGRES_URL ||
  !!process.env.MYSQL_URL ||
  !!process.env.DB_URL;
const cache = new Map();
const dataFileResult = dataFile("autoreplies.json");
const picked = (length) => length[Math.floor(Math.random() * length.length)];
const callback2 = (toLowerCase) => toLowerCase.toLowerCase().trim();
function fn(arg, some) {
  const callback2Result = callback2(arg);
  return some.some((item) =>
    typeof item === "string" ? callback2Result.includes(item) : item.test(callback2Result),
  );
}
async function loadData() {
  try {
    if (useDatabase) {
      const setting = await lightweightStore.getSetting("global", "autoreplies");
      return setting?.replies || [];
    }
    if (fs.existsSync(dataFileResult)) {
      const parsed = JSON.parse(fs.readFileSync(dataFileResult, "utf-8"));
      return parsed.replies || [];
    }
  } catch {}
  return [];
}
async function fn2(arg, arg2) {
  const callback2Result = callback2(arg);
  for (const value of await loadData()) {
    const lower = value.trigger.toLowerCase();
    const value2 = value.exactMatch ? callback2Result === lower : callback2Result.includes(lower);
    if (value2) {
      return value.response.replace("{name}", arg2);
    }
  }
  return null;
}
function fn3(match) {
  const value = match.match(/[\d\s+\-*/.%()]+/)?.[0]?.trim();
  if (!value || value.length < 3) {
    return null;
  }
  try {
    const toFixed = Function('"use strict"; return (' + value + ")")();
    if (typeof toFixed === "number" && isFinite(toFixed)) {
      const value2 = Number.isInteger(toFixed) ? toFixed : parseFloat(toFixed.toFixed(6));
      return "🔢 *" + value.trim() + " = " + value2 + "*";
    }
  } catch {}
  return null;
}
const items = [
  {
    patterns: [
      "hello",
      "hi ",
      "hey ",
      "heyy",
      "helo",
      "hii",
      "hiii",
      "good morning",
      "good evening",
      "good afternoon",
      "salam",
      "assalam",
      "asslam",
      "walaikum",
      "namaste",
      "namaskar",
      "howdy",
      "what's up",
      "whats up",
      "yo ",
      "greetings",
      "hola",
    ],
    responses: [
      "Hey! 👋 What's on your mind?",
      "Hello there! 😊 How can I help you today?",
      "Hi! Great to hear from you. What do you need?",
      "Hey hey! 🙌 What's up?",
      "Hello! Hope you're having a great day 🌟",
      "Walaikum Assalam! 🌙 How are you?",
      "Namaste! 🙏 How can I assist you?",
    ],
  },
  {
    patterns: [
      "how are you",
      "how r u",
      "how ru",
      "hru",
      "how do you do",
      "you ok",
      "you good",
      "u ok",
      "u good",
      "kaisa hai",
      "kaisi ho",
      "kaise ho",
      "kya haal",
    ],
    responses: [
      "I'm doing great, thanks for asking! 😄 What about you?",
      "Running at full speed! ⚡ How can I help?",
      "Better now that you're here! 😊",
      "All systems go! 🚀 What do you need?",
      "Mast hoon yaar! 😎 Tu bata?",
    ],
  },
  {
    patterns: [
      "who are you",
      "what are you",
      "your name",
      "who made you",
      "who created you",
      "who built you",
      "are you a bot",
      "are you human",
      "are you ai",
      "are you robot",
      "introduce yourself",
      "tell me about yourself",
      "tum kaun ho",
      "aap kaun",
    ],
    responses: [
      "I'm *MEGA MD* — your offline WhatsApp assistant built by *Mr Frank* 🤖\nNo internet needed for chatting with me!",
      "I'm MEGA MD Bot! 💪 Created by *Mr Frank*.\nFully offline — pure speed, zero API calls!",
      "MEGA MD at your service! 🫡 Built by *Mr Frank*, running 24/7 just for you.",
    ],
  },
  {
    patterns: [
      "thank you",
      "thanks",
      "thankyou",
      "thx",
      "thnx",
      "shukriya",
      "dhanyawad",
      "thank u",
      "thanks a lot",
      "much appreciated",
    ],
    responses: [
      "You're welcome! 😊 Anytime!",
      "No problem at all! 🙌",
      "Happy to help! 🌟",
      "My pleasure! 😄",
      "Koi baat nahi! 🙏 Always here for you!",
    ],
  },
  {
    patterns: [
      "bye",
      "goodbye",
      "good bye",
      "see you",
      "see ya",
      "cya",
      "take care",
      "ttyl",
      "gotta go",
      "khuda hafiz",
      "allah hafiz",
      "alvida",
      "tata",
    ],
    responses: [
      "Bye! Take care 👋",
      "See you later! 😊",
      "Goodbye! Come back soon 🌟",
      "Allah Hafiz! 🌙",
      "Take care! I'll be here when you need me 💙",
    ],
  },
  {
    patterns: ["good morning", "gm ", "morning everyone", "sabah al khair", "subah bakhair"],
    responses: [
      "Good morning! ☀️ Rise and shine! Hope your day is amazing!",
      "Good morning! 🌅 Today is a new chance to do something great!",
      "GM! ☀️ Grab that coffee and conquer the day! ☕💪",
      "Subah Bakhair! 🌄 May your day be filled with joy and success!",
    ],
  },
  {
    patterns: ["good night", "gn ", "goodnight", "shab bakhair", "going to sleep", "sleeping now"],
    responses: [
      "Good night! 🌙 Sleep well and sweet dreams! 💤",
      "Shab Bakhair! 🌙✨ Rest well, tomorrow is a new day!",
      "GN! 😴 Don't let the bugs bite... unless you're a developer 😄",
    ],
  },
  {
    patterns: ["joke", "tell me a joke", "make me laugh", "something funny", "crack a joke"],
    responses: [
      "Why don't scientists trust atoms? Because they make up everything! 😂",
      "Why do programmers prefer dark mode? Because light attracts bugs! 🐛😂",
      "I told a joke about construction. I'm still working on it! 🏗️😂",
      "Why did the math book look sad? It had too many problems! 📚😢😂",
      "What do you call cheese that isn't yours? Nacho cheese! 🧀😂",
      "Why did the bicycle fall over? It was two-tired! 🚲😂",
      "What's a computer's favorite snack? Microchips! 💻😂",
      "What do you call a sleeping dinosaur? A dino-snore! 🦕😂",
    ],
  },
  {
    patterns: [
      "motivate me",
      "motivation",
      "inspire me",
      "i am sad",
      "feeling sad",
      "i feel sad",
      "i need motivation",
      "give up",
      "i want to give up",
      "life is hard",
      "i am struggling",
      "encourage me",
      "feeling low",
      "i am depressed",
    ],
    responses: [
      "💪 *Don't give up!*\nEvery expert was once a beginner. Every pro was once an amateur. Keep going!",
      "🌟 *You've got this!*\nThe fact that you're still trying makes you stronger than you think.",
      "🔥 *Believe in yourself!*\nYou have survived 100% of your worst days so far. That's a perfect score!",
      "🚀 *Hard times don't last.*\nTough people do. You're tougher than you know!",
      "💡 *Remember:*\nDiamonds are just coal that handled pressure extremely well. So can you!",
    ],
  },
  {
    patterns: [
      "fact",
      "tell me a fact",
      "random fact",
      "did you know",
      "fun fact",
      "something interesting",
      "amaze me",
      "teach me something",
    ],
    responses: [
      "🧠 *Did you know?*\nHoney never spoils. Archaeologists found 3000-year-old honey in Egyptian tombs still edible!",
      "🐙 *Amazing:*\nOctopuses have 3 hearts, blue blood, and 9 brains (1 central + 1 per arm)!",
      "⚡ *Tech fact:*\nThe first computer bug was an actual bug — a moth stuck in a Harvard computer in 1947!",
      "🌙 *Space fact:*\nA full NASA spacesuit costs $12 million. 70% of that is the backpack and control module!",
      "🐝 *Nature fact:*\nBees can recognize human faces using the same method humans do!",
      "📱 *Tech fact:*\nThe first SMS ever sent said 'Merry Christmas' — on December 3, 1992!",
      "🌍 *Did you know?*\nA day on Venus is longer than a year on Venus. It rotates incredibly slowly!",
    ],
  },
  {
    patterns: ["riddle", "tell me a riddle", "give me a riddle", "brain teaser", "puzzle me"],
    responses: [
      "🧩 *Riddle:*\nI speak without a mouth and hear without ears. I have no body but come alive with wind.\n_(Answer: An echo)_",
      "🧩 *Riddle:*\nThe more you take, the more you leave behind. What am I?\n_(Answer: Footsteps)_",
      "🧩 *Riddle:*\nI have cities but no houses, mountains but no trees, water but no fish.\n_(Answer: A map)_",
      "🧩 *Riddle:*\nWhat has hands but can't clap?\n_(Answer: A clock)_",
      "🧩 *Riddle:*\nWhat gets wetter as it dries?\n_(Answer: A towel)_",
    ],
  },
  {
    patterns: ["roast me", "say something mean", "insult me", "roast karo", "be mean"],
    responses: [
      "You asked for it! 😈 You're so slow, you'd lose a race to a parked car!",
      "If laziness was a sport, you'd still be too lazy to compete 😂",
      "I'd roast you harder but my mama said I can't burn trash 🔥😂",
      "You're the reason they put instructions on shampoo bottles 😂",
    ],
  },
  {
    patterns: ["compliment me", "say something nice", "praise me", "be nice to me"],
    responses: [
      "You're literally the best thing since WiFi was invented! 🌟",
      "Your messages always brighten up this chat! ☀️",
      "You're smarter than you think and kinder than you know 🫶",
      "If awesomeness was a currency, you'd be a billionaire 💰✨",
    ],
  },
  {
    patterns: [
      "you are great",
      "you are awesome",
      "you are amazing",
      "good bot",
      "nice bot",
      "best bot",
      "love you",
      "i love you",
      "you rock",
      "well done",
      "good job",
      "superb",
    ],
    responses: [
      "Aww thank you! 😊 You just made my day!",
      "That means a lot! 🥹 You're the best user ever!",
      "Stop it, you're making me blush! 😳",
      "Thanks! 💪 I try my best for you!",
    ],
  },
  {
    patterns: [
      "you are stupid",
      "you are dumb",
      "you are useless",
      "bad bot",
      "worst bot",
      "i hate you",
      "hate you",
      "shut up",
      "you suck",
      "useless bot",
    ],
    responses: [
      "Ouch! 😅 I'm trying my best, I promise!",
      "That hurt! 😢 But I'll keep helping you anyway 💪",
      "Okay okay! Tell me what you actually need and I'll nail it 🎯",
    ],
  },
  {
    patterns: [
      "i am hungry",
      "i am starving",
      "what should i eat",
      "food suggestion",
      "hungry",
      "khana",
      "khaana",
      "suggest food",
      "what to eat",
    ],
    responses: [
      "🍕 Pizza is always the answer! Unless the question is 'what's healthy?' 😄",
      "How about some *Biryani*? 🍛 Never goes wrong!",
      "Try making *Maggi* — fast, easy, and hits different at midnight! 🍜",
      "Chai aur biscuit — the ultimate combo! ☕🍪",
    ],
  },
  {
    patterns: ["i am bored", "feeling bored", "nothing to do", "entertain me", "so bored"],
    responses: [
      "Bored? Try `.trivia` for a quiz! 🎯",
      "Play `.tictactoe` with someone in the group! 🎮",
      "Try `.joke` for some laughs! 😂",
      "How about `.8ball` — ask it a question! 🎱",
    ],
  },
  {
    patterns: [
      "health tips",
      "fitness tips",
      "how to lose weight",
      "how to stay fit",
      "exercise tips",
      "diet tips",
      "be healthy",
    ],
    responses: [
      "💪 Start with just 20 minutes of walking daily. Consistency beats intensity!",
      "🥗 Drink water before every meal. Reduces appetite and helps digestion!",
      "😴 Sleep 7-8 hours. Poor sleep ruins diet, exercise, and mental health!",
      "🏃 No gym? 30 pushups + 30 squats + 30 situps daily is a full workout!",
    ],
  },
  {
    patterns: ["study tips", "how to study", "i have exam", "exam tips", "i cant focus"],
    responses: [
      "📚 Use Pomodoro — 25 min study, 5 min break. Your brain absorbs more!",
      "✏️ Write notes by hand. Handwriting increases memory retention by 34%!",
      "💡 Phone in another room = 20% better concentration. Distance matters!",
      "🧠 Teach what you learned to someone else. If you can explain it, you know it!",
    ],
  },
  {
    patterns: [
      "mashallah",
      "subhanallah",
      "alhamdulillah",
      "allahu akbar",
      "inshallah",
      "bismillah",
      "astaghfirullah",
      "jazakallah",
    ],
    responses: [
      "Alhamdulillah! 🤲 May Allah bless you!",
      "SubhanAllah! ✨ Glory be to Allah!",
      "Ameen! 🤲 May Allah accept our duas!",
      "JazakAllah Khair! 🌙 May Allah reward you!",
    ],
  },
  {
    patterns: [
      "i love you",
      "i like you",
      "will you marry me",
      "be my girlfriend",
      "be my boyfriend",
      "do you love me",
      "can we date",
    ],
    responses: [
      "Aww! 😳 I'm a bot though... but you're sweet!",
      "I appreciate that! But I'm an AI — my heart runs on code 💻❤️",
      "Ha! 😂 Save that love for a real human!",
    ],
  },
  {
    patterns: ["sorry", "i am sorry", "my bad", "forgive me", "apologies", "maafi"],
    responses: [
      "No worries at all! 😊",
      "All good! 👍 No need to apologize!",
      "Koi baat nahi! 🙏 All forgiven!",
    ],
  },
  {
    patterns: ["test", "ping", "you there", "are you there", "you awake", "online", "active"],
    responses: [
      "Pong! 🏓 I'm here and ready!",
      "Online and fully operational! ✅",
      "Active and ready! ⚡",
    ],
  },
  {
    patterns: [
      "how to make money",
      "money tips",
      "how to earn",
      "save money",
      "paise kaise kamaye",
    ],
    responses: [
      "💰 Spend less than you earn. Sounds simple, but it's the foundation of wealth!",
      "📈 Start small. Even saving ₹100/day = ₹36,500/year. Consistency beats amount!",
      "🚀 Build skills. The fastest way to earn more is to become more valuable!",
    ],
  },
  {
    patterns: [/^(yes|no|yeah|nah|nope|yep|yup|sure|ok|okay|hmm|hm)$/],
    responses: [
      "Got it! 👍 Anything else?",
      "Okay! 😊 What else can I help with?",
      "Cool! 🙌 What's next?",
    ],
  },
];
async function fn4(arg, arg2) {
  const callback2Result = callback2(arg);
  const result = await fn2(arg, arg2);
  if (result) {
    return result;
  }
  if (
    /what.?time|current time|time batao|time kya|time is it|time now|time please/.test(
      callback2Result,
    )
  ) {
    const date = new Date();
    return (
      "🕐 *Current Time:* " +
      date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }) +
      "\n📅 *Date:* " +
      date.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }
  if (/what.?date|today.?date|current date|aaj ki date|which day|what day/.test(callback2Result)) {
    const date = new Date();
    return (
      "📅 *Today is:* " +
      date.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }
  const matchResult = callback2Result.match(/born in (\d{4})|birth year.?(\d{4})/);
  if (matchResult) {
    const number = parseInt(matchResult[1] || matchResult[2], 10);
    const date = new Date().getFullYear() - number;
    if (date > 0 && date < 150) {
      return (
        "🎂 If you were born in *" +
        number +
        "*, you are *" +
        date +
        " years old* in " +
        new Date().getFullYear() +
        "!"
      );
    }
  }
  if (/\d.*[+\-*/].*\d/.test(callback2Result)) {
    const result2 = fn3(callback2Result);
    if (result2) {
      return result2;
    }
  }
  for (const value of items) {
    if (fn(arg, value.patterns)) {
      return picked(value.responses).replace("{name}", arg2);
    }
  }
  return picked([
    "Hmm, I'm not sure about that! 🤔 Try asking differently.",
    "I didn't quite catch that! Could you rephrase? 🙏",
    "That's beyond me right now! Try `.chatbot` for AI-powered answers 🤖",
    "Sorry " + arg2 + ", I didn't get that. Type .menu for available commands!",
  ]);
}
module.exports = {
  command: "localbot2",
  aliases: ["lbot2", "offlinebot2", "localai2", "lb2"],
  category: "ai",
  description: "Built-in offline chatbot — no internet, no API, instant responses",
  usage: ".localbot2 on/off\n.localbot2 <message>",
  async handler(sock, pushName, args, extra) {
    const { chatId, channelInfo, senderId } = extra;
    const number = (pushName.pushName || senderId.split("@")[0] || "there").split(" ")[0];
    const option = args[0]?.toLowerCase();
    if (option === "on") {
      cache.set(chatId, {
        enabled: true,
        lastActivity: Date.now(),
      });
      const sendOptions = {
        quoted: pushName,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "🤖 *Local Bot Activated!*\n\nI'm now listening in this chat.\nJust type anything and I'll respond!\n\n_Fully offline • No API • Instant replies_\n\nType `.localbot2 off` to deactivate.",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    if (option === "off") {
      cache.delete(chatId);
      const content = {
        text: "🤖 Local Bot *deactivated*.\nUse `.localbot2 on` to reactivate.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: pushName,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    if (option === "status") {
      const cached = cache.get(chatId);
      const content = {
        text: "🤖 Local Bot: " + (cached?.enabled ? "🟢 *Active*" : "🔴 *Inactive*"),
        ...channelInfo,
      };
      const sendOptions = {
        quoted: pushName,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const cached = cache.get(chatId);
      const sendOptions = {
        quoted: pushName,
      };
      return await sock.sendMessage(
        chatId,
        {
          text:
            "🤖 *MEGA MD Local Bot*\n\n_Zero API • Fully Offline • Instant_\n\n*Chat directly:*\n`.localbot2 hello`\n`.localbot2 tell me a joke`\n`.localbot2 motivate me`\n`.localbot2 what time is it`\n`.localbot2 25 * 4`\n\n*Auto-reply mode:*\n`.localbot2 on` — respond to ALL messages in this chat\n`.localbot2 off` — stop\n\n" +
            ("*Status:* " + (cached?.enabled ? "🟢 Active" : "🔴 Inactive")),
          ...channelInfo,
        },
        sendOptions,
      );
    }
    await sock.presenceSubscribe(chatId);
    await sock.sendPresenceUpdate("composing", chatId);
    await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 800));
    await sock.sendPresenceUpdate("paused", chatId);
    const sendOptions = {
      quoted: pushName,
    };
    await sock.sendMessage(
      chatId,
      {
        text: await fn4(trimmed, number),
        ...channelInfo,
      },
      sendOptions,
    );
  },
};
async function handleLocalBotMessage(sock, pushName, chatId, text, senderId, arg2) {
  const cached = cache.get(chatId);
  if (!cached?.enabled) {
    return false;
  }
  if (!text || /^[.!/]/.test(text.trim())) {
    return false;
  }
  if (Date.now() - cached.lastActivity > 86400000) {
    cache.delete(chatId);
    return false;
  }
  cached.lastActivity = Date.now();
  try {
    const number = (pushName.pushName || senderId.split("@")[0] || "there").split(" ")[0];
    await sock.presenceSubscribe(chatId);
    await sock.sendPresenceUpdate("composing", chatId);
    await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 1000));
    await sock.sendPresenceUpdate("paused", chatId);
    const sendOptions = {
      quoted: pushName,
    };
    await sock.sendMessage(
      chatId,
      {
        text: await fn4(text, number),
        ...arg2,
      },
      sendOptions,
    );
  } catch {}
  return true;
}
module.exports.handleLocalBotMessage = handleLocalBotMessage;
