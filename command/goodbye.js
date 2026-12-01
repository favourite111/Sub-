// Powered by Mr Frank
const { handleGoodbye } = require("../utils/welcome.js");
const { isGoodByeOn, getGoodbye } = require("../utils/index.js");
async function sendHelper(sock, chatId, arg) {
  const isGoodByeOnResult = await isGoodByeOn(chatId);
  if (!isGoodByeOnResult) {
    return;
  }
  const getGoodbyeResult = await getGoodbye(chatId);
  const groupMetadataResult = await sock.groupMetadata(chatId);
  const subject = groupMetadataResult.subject;
  for (const value of arg) {
    try {
      const value2 = typeof value === "string" ? value : value.id || value.toString();
      const number = value2.split("@")[0];
      let value32 = number;
      try {
        const getBusinessProfileResult = await sock.getBusinessProfile(value2);
        if (getBusinessProfileResult && getBusinessProfileResult.name) {
          value32 = getBusinessProfileResult.name;
        } else {
          const participants = groupMetadataResult.participants;
          const found = participants.find((item) => item.id === value2);
          if (found && found.name) {
            value32 = found.name;
          }
        }
      } catch (err) {
        console.log("Could not fetch display name, using phone number");
      }
      let caption;
      if (getGoodbyeResult) {
        caption = getGoodbyeResult.replace(/{user}/g, "@" + value32).replace(/{group}/g, subject);
      } else {
        caption = "*@" + value32 + "* we will never miss you!";
      }
      try {
        let text = "https://img.pyrocdn.com/dbKUgahg.png";
        try {
          const profilePictureUrlResult = await sock.profilePictureUrl(value2, "image");
          if (profilePictureUrlResult) {
            text = profilePictureUrlResult;
          }
        } catch (err) {
          console.log("Could not fetch profile picture, using default");
        }
        const value4 =
          "https://api.some-random-api.com/welcome/img/2/gaming1?type=leave&textcolor=red&username=" +
          encodeURIComponent(value32) +
          "&guildName=" +
          encodeURIComponent(subject) +
          "&memberCount=" +
          groupMetadataResult.participants.length +
          "&avatar=" +
          encodeURIComponent(text);
        const response = await fetch(value4);
        if (response.ok) {
          const fromResult = Buffer.from(await response.arrayBuffer());
          const options = {
            image: fromResult,
            caption,
            mentions: [value2],
          };
          await sock.sendMessage(chatId, options);
          continue;
        }
      } catch (err) {
        console.log("Image generation failed, falling back to text");
      }
      const content = {
        text: caption,
        mentions: [value2],
      };
      await sock.sendMessage(chatId, content);
    } catch (err) {
      console.error("Error sending goodbye message:", err);
      const value2 = typeof value === "string" ? value : value.id || value.toString();
      const number = value2.split("@")[0];
      let value4;
      if (getGoodbyeResult) {
        value4 = getGoodbyeResult.replace(/{user}/g, "@" + number).replace(/{group}/g, subject);
      } else {
        value4 = "Goodbye @" + number + "! 👋";
      }
      const content = {
        text: value4,
        mentions: [value2],
      };
      await sock.sendMessage(chatId, content);
    }
  }
}
module.exports = {
  command: "goodbye",
  aliases: ["bye", "leave"],
  category: "admin",
  description: "Configure goodbye messages for leaving members",
  usage: ".goodbye <on|off|set message>",
  groupOnly: true,
  adminOnly: true,
  async handler(arg, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const joined = args.join(" ");
    await handleGoodbye(arg, chatId, msg, joined);
  },
  handleLeaveEvent: sendHelper,
};
