// Powered by Mr Frank
const { addWelcome, delWelcome, isWelcomeOn, addGoodbye, delGoodBye, isGoodByeOn } = require("../utils/index.js");
async function handleWelcome(sock, chatId, quoted, senderId) {
  if (!senderId) {
    const sendOptions = {
      text: "📥 *Welcome Message Setup*\n\n✅ *.welcome on* — Enable welcome messages\n🛠️ *.welcome set Your custom message* — Set a custom welcome message\n🚫 *.welcome off* — Disable welcome messages\n\n*Available Variables:*\n• {user} - Mentions the new member\n• {group} - Shows group name\n• {description} - Shows group description",
      quoted,
    };
    return sock.sendMessage(chatId, sendOptions);
  }
  const [item, ...rest] = senderId.split(" ");
  const lower = item.toLowerCase();
  const joined = rest.join(" ");
  if (lower === "on") {
    if (await isWelcomeOn(chatId)) {
      const sendOptions = {
        text: "⚠️ Welcome messages are *already enabled*.",
        quoted,
      };
      return sock.sendMessage(chatId, sendOptions);
    }
    await addWelcome(chatId, true, "Welcome {user} to {group}! 🎉");
    const sendOptions = {
      text: "✅ Welcome messages *enabled* with simple message. Use *.welcome set [your message]* to customize.",
      quoted,
    };
    return sock.sendMessage(chatId, sendOptions);
  }
  if (lower === "off") {
    if (!(await isWelcomeOn(chatId))) {
      const sendOptions = {
        text: "⚠️ Welcome messages are *already disabled*.",
        quoted,
      };
      return sock.sendMessage(chatId, sendOptions);
    }
    await delWelcome(chatId);
    const sendOptions = {
      text: "✅ Welcome messages *disabled* for this group.",
      quoted,
    };
    return sock.sendMessage(chatId, sendOptions);
  }
  if (lower === "set") {
    if (!joined) {
      const sendOptions = {
        text: "⚠️ Please provide a custom welcome message. Example: *.welcome set Welcome to the group!*",
        quoted,
      };
      return sock.sendMessage(chatId, sendOptions);
    }
    await addWelcome(chatId, true, joined);
    const sendOptions = {
      text: "✅ Custom welcome message *set successfully*.",
      quoted,
    };
    return sock.sendMessage(chatId, sendOptions);
  }
  const sendOptions = {
    text: "❌ Invalid command. Use:\n*.welcome on* - Enable\n*.welcome set [message]* - Set custom message\n*.welcome off* - Disable",
    quoted,
  };
  return sock.sendMessage(chatId, sendOptions);
}
async function handleGoodbye(sock, chatId, quoted, arg2) {
  const startsWith = arg2?.toLowerCase();
  if (!arg2) {
    const sendOptions = {
      text: "📤 *Goodbye Message Setup*\n\n✅ *.goodbye on* — Enable goodbye messages\n🛠️ *.goodbye set Your custom message* — Set a custom goodbye message\n🚫 *.goodbye off* — Disable goodbye messages\n\n*Available Variables:*\n• {user} - Mentions the leaving member\n• {group} - Shows group name",
      quoted,
    };
    return sock.sendMessage(chatId, sendOptions);
  }
  if (startsWith === "on") {
    if (await isGoodByeOn(chatId)) {
      const sendOptions = {
        text: "⚠️ Goodbye messages are *already enabled*.",
        quoted,
      };
      return sock.sendMessage(chatId, sendOptions);
    }
    await addGoodbye(chatId, true, "Goodbye {user} 👋");
    const sendOptions = {
      text: "✅ Goodbye messages *enabled* with simple message. Use *.goodbye set [your message]* to customize.",
      quoted,
    };
    return sock.sendMessage(chatId, sendOptions);
  }
  if (startsWith === "off") {
    if (!(await isGoodByeOn(chatId))) {
      const sendOptions = {
        text: "⚠️ Goodbye messages are *already disabled*.",
        quoted,
      };
      return sock.sendMessage(chatId, sendOptions);
    }
    await delGoodBye(chatId);
    const sendOptions = {
      text: "✅ Goodbye messages *disabled* for this group.",
      quoted,
    };
    return sock.sendMessage(chatId, sendOptions);
  }
  if (startsWith.startsWith("set ")) {
    const substringResult = arg2.substring(4);
    if (!substringResult) {
      const sendOptions = {
        text: "⚠️ Please provide a custom goodbye message. Example: *.goodbye set Goodbye!*",
        quoted,
      };
      return sock.sendMessage(chatId, sendOptions);
    }
    await addGoodbye(chatId, true, substringResult);
    const sendOptions = {
      text: "✅ Custom goodbye message *set successfully*.",
      quoted,
    };
    return sock.sendMessage(chatId, sendOptions);
  }
  const sendOptions = {
    text: "❌ Invalid command. Use:\n*.goodbye on* - Enable\n*.goodbye set [message]* - Set custom message\n*.goodbye off* - Disable",
    quoted,
  };
  return sock.sendMessage(chatId, sendOptions);
}
module.exports.handleWelcome = handleWelcome;
module.exports.handleGoodbye = handleGoodbye;
