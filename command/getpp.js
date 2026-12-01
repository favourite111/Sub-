// Powered by Mr Frank
module.exports = {
  command: "getpp",
  aliases: ["dlpp", "profilepic", "getdp"],
  category: "general",
  description: "Get user profile picture",
  usage: ".getpp @user or reply or number",
  async handler(sock, msg, args, arg2) {
    const remoteJid = msg.key.remoteJid;
    const endsWith = remoteJid.endsWith("@g.us");
    let targetJid;
    let text = "Unknown";
    let text2 = "";
    const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
    if (contextInfo?.mentionedJid?.[0]) {
      targetJid = contextInfo.mentionedJid[0];
    } else if (contextInfo?.participant) {
      targetJid = contextInfo.participant;
      if (contextInfo.pushName) {
        text = contextInfo.pushName;
      }
    } else if (args[0]) {
      const cleanNumber = args[0].replace(/[^0-9]/g, "");
      if (cleanNumber.length >= 10) {
        targetJid = cleanNumber + "@s.whatsapp.net";
        text = "";
      } else {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          remoteJid,
          {
            text: "❌ Invalid number. Use format: 263719647303 or +263719647303",
          },
          sendOptions,
        );
      }
    } else {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        remoteJid,
        {
          text: "📸 *Get Profile Picture*\n\nUsage:\n• Reply to a message\n• Mention someone: `.getpp @user`\n• Provide a number: `.getpp 923001234567`",
        },
        sendOptions,
      );
    }
    try {
      let endsWith22 = targetJid;
      if (targetJid.endsWith("@lid") && endsWith) {
        const groupMetadataResult = await sock.groupMetadata(remoteJid);
        const found = groupMetadataResult.participants.find(
          (item) => item.lid === targetJid || item.id === targetJid,
        );
        if (found?.id) {
          endsWith22 = found.id;
        }
      }
      const length = endsWith22.replace(/@s\.whatsapp\.net|@lid/g, "").split(":")[0];
      text2 = length.length >= 10 ? "+" + length : "";
      if (text === "Unknown") {
        try {
          const getNameResult = await sock.getName(endsWith22);
          if (getNameResult && !getNameResult.startsWith("+")) {
            text = getNameResult;
          }
        } catch (err) {}
      }
      let value = null;
      try {
        value = await sock.profilePictureUrl(endsWith22, "image");
      } catch (err) {
        const content = {
          text: "❌ No profile picture found for *" + text + "* (" + text2 + ")",
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(remoteJid, content, sendOptions);
      }
      if (value) {
        const options = {
          url: value,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          remoteJid,
          {
            image: options,
            caption:
              "📸 *Profile Picture*" +
              (text && text !== "Unknown" ? "\n\n👤 *Name:* " + text : "") +
              (text2 ? "\n📱 *Number:* " + text2 : ""),
          },
          sendOptions,
        );
      }
    } catch (err) {
      console.error("GetPP Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        remoteJid,
        {
          text: "❌ Failed to fetch profile picture.",
        },
        sendOptions,
      );
    }
  },
};
