// Powered by Mr Frank
const { handleWelcome } = require("../utils/welcome.js");
const { isWelcomeOn, getWelcome } = require("../utils/index.js");
module.exports = {
  command: "welcome",
  aliases: ["setwelcome"],
  category: "admin",
  description: "Configure welcome message for the group",
  usage: ".welcome [on/off/message]",
  groupOnly: true,
  adminOnly: true,
  async handler(arg, arg2, args, extra) {
    const { chatId } = extra;
    const joined = args.join(" ");
    await handleWelcome(arg, chatId, arg2, joined);
  },
};
async function handleJoinEvent(sock, chatId, arg) {
  const isWelcomeOnResult = await isWelcomeOn(chatId);
  if (!isWelcomeOnResult) {
    return;
  }
  const getWelcomeResult = await getWelcome(chatId);
  const groupMetadataResult = await sock.groupMetadata(chatId);
  const subject = groupMetadataResult.subject;
  const text = groupMetadataResult.desc || "No description available";
  const newsletterInfo = {
    newsletterJid: "120363319098372999@newsletter",
    newsletterName: "MEGA MD",
    serverMessageId: -1,
  };
  const options2 = {
    forwardingScore: 1,
    isForwarded: true,
    forwardedNewsletterMessageInfo: newsletterInfo,
  };
  const options3 = {
    contextInfo: options2,
  };
  const options32 = options3;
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
      if (getWelcomeResult) {
        caption = getWelcomeResult
          .replace(/{user}/g, "@" + value32)
          .replace(/{group}/g, subject)
          .replace(/{description}/g, text);
      } else {
        const date = new Date();
        const value4 = date.toLocaleString("en-US", {
          month: "2-digit",
          day: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        });
        caption =
          "╭╼━≪•𝙽𝙴𝚆 𝙼𝙴𝙼𝙱𝙴𝚁•≫━╾╮\n┃𝚆𝙴𝙻𝙲𝙾𝙼𝙴: @" +
          value32 +
          " 👋\n┃Member count: #" +
          groupMetadataResult.participants.length +
          "\n┃𝚃𝙸𝙼𝙴: " +
          value4 +
          "⏰\n╰━━━━━━━━━━━━━━━╯\n\n*@" +
          value32 +
          "* Welcome to *" +
          subject +
          "*! 🎉\n*Group 𝙳𝙴𝚂𝙲𝚁𝙸𝙿𝚃𝙸𝙾𝙽*\n" +
          text +
          "\n\n> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ SubZero MD*";
      }
      try {
        let text2 = "https://img.pyrocdn.com/dbKUgahg.png";
        try {
          const profilePictureUrlResult = await sock.profilePictureUrl(value2, "image");
          if (profilePictureUrlResult) {
            text2 = profilePictureUrlResult;
          }
        } catch (err) {
          console.log("Could not fetch profile picture, using default");
        }
        const value4 =
          "https://api.some-random-api.com/welcome/img/2/gaming3?type=join&textcolor=green&username=" +
          encodeURIComponent(value32) +
          "&guildName=" +
          encodeURIComponent(subject) +
          "&memberCount=" +
          groupMetadataResult.participants.length +
          "&avatar=" +
          encodeURIComponent(text2);
        const response = await fetch(value4);
        if (response.ok) {
          const fromResult = Buffer.from(await response.arrayBuffer());
          const options4 = {
            image: fromResult,
            caption,
            mentions: [value2],
            ...options32,
          };
          await sock.sendMessage(chatId, options4);
          continue;
        }
      } catch (err) {
        console.log("Image generation failed, falling back to text");
      }
      const content = {
        text: caption,
        mentions: [value2],
        ...options32,
      };
      await sock.sendMessage(chatId, content);
    } catch (err) {
      console.error("Error sending welcome message:", err);
      const value2 = typeof value === "string" ? value : value.id || value.toString();
      const number = value2.split("@")[0];
      let value4;
      if (getWelcomeResult) {
        value4 = getWelcomeResult
          .replace(/{user}/g, "@" + number)
          .replace(/{group}/g, subject)
          .replace(/{description}/g, text);
      } else {
        value4 = "Welcome @" + number + " to " + subject + "! 🎉";
      }
      const content = {
        text: value4,
        mentions: [value2],
        ...options32,
      };
      await sock.sendMessage(chatId, content);
    }
  }
}
module.exports.handleJoinEvent = handleJoinEvent;
