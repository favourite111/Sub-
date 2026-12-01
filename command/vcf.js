// Powered by Mr Frank
const fs_extra = require("fs-extra");
const path = require("path");
const os = require("os");
const config = require("../config.js");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
const value = config.prefixes[0];
module.exports = {
  command: "vcf",
  aliases: ["contacts", "exportcontacts", "groupcontacts"],
  category: "tools",
  description: "Generate VCF contact file for all group members",
  usage: ".vcf",
  groupOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    if (!chatId.endsWith("@g.us")) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ *This command can only be used in groups.*",
        },
        sendOptions,
      );
    }
    const content = {
      text: "📇",
      key: msg.key,
    };
    const options = {
      react: content,
    };
    await sock.sendMessage(chatId, options);
    try {
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(
        chatId,
        {
          text:
            "📇 *Generating VCF Contacts...*\n\n⏳ Fetching group members and creating contact file...\n\n" +
            ("> " + footer),
        },
        sendOptions,
      );
      const groupMetadataResult = await sock.groupMetadata(chatId);
      const items = groupMetadataResult.participants || [];
      if (items.length < 2) {
        const options2 = {
          delete: sentMessage.key,
        };
        await sock.sendMessage(chatId, options2);
        const content2 = {
          text: "❌",
          key: msg.key,
        };
        const options3 = {
          react: content2,
        };
        await sock.sendMessage(chatId, options3);
        const sendOptions2 = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *Group must have at least 2 members.*",
          },
          sendOptions2,
        );
      }
      if (items.length > 1000) {
        const options2 = {
          delete: sentMessage.key,
        };
        await sock.sendMessage(chatId, options2);
        const content2 = {
          text: "❌",
          key: msg.key,
        };
        const options3 = {
          react: content2,
        };
        await sock.sendMessage(chatId, options3);
        const sendOptions2 = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *Group is too large (max 1000 members).*",
          },
          sendOptions2,
        );
      }
      let text2 = "";
      let count = 0;
      let count2 = 0;
      items.forEach((entry) => {
        const value2 = entry.id.split("@")[0];
        const text3 = entry.notify || "User_" + value2;
        const value3 = entry.admin === "admin" || entry.admin === "superadmin";
        if (value3) {
          count++;
        } else {
          count2++;
        }
        const value4 = value3 ? "[ADMIN] " + text3 : text3;
        text2 +=
          "BEGIN:VCARD\nVERSION:3.0\n" +
          ("FN:" + value4 + "\n") +
          ("TEL;TYPE=CELL:+" + value2 + "\n") +
          ("NOTE:From " +
            groupMetadataResult.subject +
            " | Role: " +
            (value3 ? "Admin" : "Member") +
            "\n") +
          "END:VCARD\n\n";
      });
      const joinedPath = path.join(os.tmpdir(), "subzero_vcf");
      await fs_extra.ensureDir(joinedPath);
      const replaced = groupMetadataResult.subject.replace(/[^\w\s]/g, "").replace(/\s+/g, "_");
      const now = Date.now();
      const joinedPath2 = path.join(joinedPath, replaced + "_" + now + ".vcf");
      await fs_extra.writeFile(joinedPath2, text2);
      const statResult = await fs_extra.stat(joinedPath2);
      const formatted = (statResult.size / 1024).toFixed(2);
      const options2 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options2);
      const value2 = new Date().toLocaleString("en-US", {
        timeZone: process.env.TIMEZONE || "Africa/Harare",
        hour12: true,
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          document: fs_extra.readFileSync(joinedPath2),
          mimetype: "text/vcard",
          fileName: replaced + "_contacts.vcf",
          caption:
            "╭━━━〔 *📇 GROUP CONTACTS* 〕━━━┈\n┃\n┃ ✅ *VCF file generated successfully!*\n┃\n┣━━━〔 *📊 STATISTICS* 〕━━━┈\n┃\n┃ 👥 *Group:* " +
            groupMetadataResult.subject +
            "\n┃ 📊 *Total Members:* " +
            items.length +
            "\n┃ 👑 *Admins:* " +
            count +
            "\n┃ 👤 *Members:* " +
            count2 +
            "\n┃ 📦 *File Size:* " +
            formatted +
            " KB\n┃ 📅 *Generated:* " +
            value2 +
            "\n┃\n┣━━━〔 *📋 FILE INFO* 〕━━━┈\n┃\n┃ • Filename: " +
            replaced +
            "_contacts.vcf\n┃ • Format: VCard 3.0\n┃ • Admins tagged with [ADMIN]\n┃ • Compatible with all phones\n┃\n┣━━━〔 *📱 HOW TO USE* 〕━━━┈\n┃\n┃ 1. Download the VCF file\n┃ 2. Open on your phone\n┃ 3. Import to contacts\n┃ 4. All members saved!\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
            footer,
          contextInfo: {
            externalAdReply: {
              title: "📇 GROUP CONTACTS EXPORT",
              body: groupMetadataResult.subject + " | " + items.length + " members",
              thumbnailUrl: text,
              mediaType: 1,
              sourceUrl: config.repoLink || "https://github.com/mrfr8nk/SUBZERO-MD",
              renderLargerThumbnail: false,
              showAdAttribution: false,
            },
          },
        },
        sendOptions2,
      );
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options3 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options3);
      setTimeout(async () => {
        try {
          if (await fs_extra.pathExists(joinedPath2)) {
            await fs_extra.unlink(joinedPath2);
          }
        } catch (err) {
          console.error("Cleanup error:", err);
        }
      }, 5000);
    } catch (err) {
      console.error("VCF Error:", err);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
      let message = err.message;
      if (err.message.includes("participants")) {
        message = "Failed to fetch group participants.";
      }
      const content3 = {
        text: "❌ *Failed to generate VCF file*\n\nError: " + message + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions);
    }
  },
};
