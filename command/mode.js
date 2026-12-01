// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
async function sendHelper(sock, msg, args, extra) {
  const { chatId, channelInfo } = extra;
  const remoteJid = msg.key.participant || msg.key.remoteJid;
  const isOwnerOrSudoCheck = msg.key.fromMe || extra.senderIsOwnerOrSudo || extra.isOwnerOrSudoCheck;
  if (!isOwnerOrSudoCheck) {
    const content = {
      text: "❌ Only the owner or sudo users can change bot mode!",
      ...channelInfo,
    };
    const sendOptions = {
      quoted: msg,
    };
    return await sock.sendMessage(chatId, content, sendOptions);
  }
  const toUpperCase = args[0]?.toLowerCase();
  const text = (await lightweightStore.getBotMode()) || "public";
  if (!toUpperCase || toUpperCase === "status" || toUpperCase === "check") {
    const options = {
      public: "🌍",
      private: "🔒",
      groups: "👥",
      inbox: "💬",
      self: "👤",
    };
    const options2 = {
      public: "Everyone can use bot (groups + private chats)",
      private: "Only owner and sudo users can use bot",
      groups: "Only works in group chats (everyone in groups)",
      inbox: "Only works in private chats (everyone in DMs)",
      self: "Owner and sudo only (same as private)",
    };
    let text2 = "📊 *BOT MODE STATUS*\n\n";
    text2 += "Current Mode: " + options[text] + " *" + text.toUpperCase() + "*\n";
    text2 += "Description: " + options2[text] + "\n\n";
    text2 += "━━━━━━━━━━━━━━━━━━━━\n\n";
    text2 += "*Available Modes:*\n\n";
    Object.entries(options2).forEach(([key2, value]) => {
      const value2 = key2 === text ? "✓ " : "";
      text2 += "" + value2 + options[key2] + " `" + key2 + "`\n" + value + "\n\n";
    });
    text2 += "*Usage:*\n";
    text2 += "• `.mode <mode>` - Change mode\n";
    text2 += "• `.mode status` - Show current mode\n\n";
    text2 += "*Examples:*\n";
    text2 += "• `.mode public` - Enable for everyone\n";
    text2 += "• `.mode groups` - Groups only\n";
    text2 += "• `.mode inbox` - Private chats only\n";
    text2 += "• `.mode private` - Owner/sudo only";
    const content = {
      text: text2,
      ...channelInfo,
    };
    const sendOptions = {
      quoted: msg,
    };
    return await sock.sendMessage(chatId, content, sendOptions);
  }
  const items = ["public", "private", "groups", "inbox", "self"];
  if (!items.includes(toUpperCase)) {
    const sendOptions = {
      quoted: msg,
    };
    return await sock.sendMessage(
      chatId,
      {
        text:
          "❌ Invalid mode: *" +
          toUpperCase +
          "*\n\nValid modes: " +
          items.join(", ") +
          "\n\nUse `.mode` to see all available modes.",
        ...channelInfo,
      },
      sendOptions,
    );
  }
  await lightweightStore.setBotMode(toUpperCase);
  const options = {
    public: "🌍",
    private: "🔒",
    groups: "👥",
    inbox: "💬",
    self: "👤",
  };
  const options2 = {
    public: "Bot is now accessible to *everyone* in groups and private chats.",
    private: "Bot is now restricted to *owner and sudo users only*.",
    groups: "Bot now works *only in group chats* (all group members can use it).",
    inbox: "Bot now works *only in private chats* (all users can DM the bot).",
    self: "Bot is now restricted to *owner and sudo users only*.",
  };
  const sendOptions = {
    quoted: msg,
  };
  await sock.sendMessage(
    chatId,
    {
      text:
        options[toUpperCase] +
        " *Mode Changed to " +
        toUpperCase.toUpperCase() +
        "*\n\n" +
        options2[toUpperCase] +
        "\n\n_Use `.mode status` to check current mode._",
      ...channelInfo,
    },
    sendOptions,
  );
}
const options = {
  command: "mode",
  aliases: ["botmode", "setmode"],
  category: "owner",
  description: "Advanced bot access control - Set who can use the bot and where",
  usage: ".mode [public|private|groups|inbox|self|status]",
  ownerOnly: true,
  handler: sendHelper,
};
module.exports = options;
