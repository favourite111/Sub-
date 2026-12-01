// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
module.exports = {
  command: "stealth",
  aliases: ["alwaysonline", "stealthmode"],
  category: "owner",
  description: "Toggle online status - bot will not send presence updates if off",
  usage: ".stealth <on|off>",
  ownerOnly: true,
  async handler(sock, quoted, args, arg) {
    const { chatId } = arg;
    const search = args[0]?.toLowerCase();
    if (!search || !["on", "off"].includes(search)) {
      const getSettingResult = await lightweightStore.getSetting("global", "stealthMode");
      const value = getSettingResult?.enabled ? "ON" : "OFF";
      let text = "";
      try {
        const getSettingResult2 = await lightweightStore.getSetting("global", "autotyping");
        if (getSettingResult2?.enabled && getSettingResult?.enabled) {
          text = "\n\n⚠️ *Autotyping is enabled* but will be blocked by stealth mode.";
        }
      } catch (err) {}
      let text2 = "";
      try {
        const getSettingResult2 = await lightweightStore.getSetting("global", "autoread");
        if (getSettingResult2?.enabled && getSettingResult?.enabled) {
          text2 = "\n⚠️ *Autoread is enabled* but will be blocked by stealth mode.";
        }
      } catch (err) {}
      const content = {
        text:
          "👻 *Stealth Mode Status:* " +
          value +
          '\n\n*Usage:* .stealth <on|off>\n\n*What it does:*\n• Blocks all presence updates (typing, online, last seen)\n• Makes the bot completely invisible\n\n*When enabled:*\n✓ No "typing..." indicator\n✓ No "online" status\n✓ Complete stealth mode' +
          text +
          text2,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const value = search === "on";
    const options = {
      enabled: value,
    };
    await lightweightStore.saveSetting("global", "stealthMode", options);
    let text = "";
    if (value) {
      try {
        const getSettingResult = await lightweightStore.getSetting("global", "autotyping");
        const getSettingResult2 = await lightweightStore.getSetting("global", "autoread");
        if (getSettingResult?.enabled || getSettingResult2?.enabled) {
          text = "\n\n*⚠️ Note:*\n";
          if (getSettingResult?.enabled) {
            text += "• Autotyping is enabled but will be blocked\n";
          }
          if (getSettingResult2?.enabled) {
            text += "• Autoread is enabled but will be blocked\n";
          }
        }
      } catch (err) {}
    }
    const content = {
      text:
        "👻 Stealth mode has been turned *" +
        (value ? "ON" : "OFF") +
        "*\n\n" +
        (value
          ? "✓ Bot is now in complete stealth mode\n✓ No presence updates\n✓ No typing indicators"
          : "✓ Presence updates enabled\n✓ Typing indicators enabled (if autotyping is on)") +
        text,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
  },
};
