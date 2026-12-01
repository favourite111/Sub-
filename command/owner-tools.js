// Powered by Mr Frank
const config = require("../config.js");
const axios = require("axios");
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
module.exports = [
  {
    command: "creategc",
    aliases: ["creategroup", "newgroup"],
    category: "owner",
    description: "Create a new WhatsApp group",
    usage: ".creategc Group Name",
    ownerOnly: true,
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      const sendOptions = {
        quoted: msg,
      };
      if (!args.length) {
        return sock.sendMessage(
          chatId,
          {
            text: "📝 *Usage:* .creategc Group Name",
          },
          sendOptions,
        );
      }
      const joined = args.join(" ");
      try {
        const groupCreateResult = await sock.groupCreate(joined, []);
        const groupInviteCodeResult = await sock.groupInviteCode(groupCreateResult.id);
        const text = "https://chat.whatsapp.com/" + groupInviteCodeResult;
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "✅ *Group Created*\n\n" +
              ("💬 *Name:* " + groupCreateResult.subject + "\n") +
              ("👤 *Owner:* @" + groupCreateResult.owner?.split("@")[0] + "\n") +
              ("🔗 *Link:* " + text + "\n\n> " + config.footer),
            mentions: groupCreateResult.owner ? [groupCreateResult.owner] : [],
          },
          sendOptions2,
        );
      } catch (err) {
        const content = {
          text: "❌ *Failed to create group:* " + err.message,
        };
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions2);
      }
    },
  },
  {
    command: "closetime",
    aliases: ["timedclose"],
    category: "owner",
    description: "Close group after a timer (admin only)",
    usage: ".closetime 10 minute",
    ownerOnly: true,
    groupOnly: true,
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      const value = Number(args[0]);
      const arg = args[1];
      const sendOptions = {
        quoted: msg,
      };
      if (!value || !arg) {
        return sock.sendMessage(
          chatId,
          {
            text: "⏳ *Usage:* .closetime 10 minute\n_Units: second, minute, hour, day_",
          },
          sendOptions,
        );
      }
      const options = {
        second: 1000,
        minute: 60000,
        hour: 3600000,
        day: 86400000,
      };
      const value2 = options[arg];
      const sendOptions2 = {
        quoted: msg,
      };
      if (!value2) {
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *Invalid unit.* Use: second, minute, hour, day",
          },
          sendOptions2,
        );
      }
      const content = {
        text: "⏳ *Group will close in " + value + " " + arg + "(s)*",
      };
      const sendOptions3 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions3);
      setTimeout(async () => {
        try {
          await sock.groupSettingUpdate(chatId, "announcement");
          await sock.sendMessage(chatId, {
            text: "🔒 *Group closed* — Only admins can send messages.",
          });
        } catch (err) {
          const content2 = {
            text: "❌ *Failed to close group:* " + err.message,
          };
          await sock.sendMessage(chatId, content2);
        }
      }, value * value2);
    },
  },
  {
    command: "opentime",
    aliases: ["timedopen"],
    category: "owner",
    description: "Open group after a timer (admin only)",
    usage: ".opentime 10 minute",
    ownerOnly: true,
    groupOnly: true,
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      const value = Number(args[0]);
      const arg = args[1];
      const sendOptions = {
        quoted: msg,
      };
      if (!value || !arg) {
        return sock.sendMessage(
          chatId,
          {
            text: "⏳ *Usage:* .opentime 10 minute\n_Units: second, minute, hour, day_",
          },
          sendOptions,
        );
      }
      const options = {
        second: 1000,
        minute: 60000,
        hour: 3600000,
        day: 86400000,
      };
      const value2 = options[arg];
      const sendOptions2 = {
        quoted: msg,
      };
      if (!value2) {
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *Invalid unit.* Use: second, minute, hour, day",
          },
          sendOptions2,
        );
      }
      const content = {
        text: "⏳ *Group will open in " + value + " " + arg + "(s)*",
      };
      const sendOptions3 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions3);
      setTimeout(async () => {
        try {
          await sock.groupSettingUpdate(chatId, "not_announcement");
          await sock.sendMessage(chatId, {
            text: "🔓 *Group opened* — Everyone can send messages.",
          });
        } catch (err) {
          const content2 = {
            text: "❌ *Failed to open group:* " + err.message,
          };
          await sock.sendMessage(chatId, content2);
        }
      }, value * value2);
    },
  },
  {
    command: "idch",
    aliases: ["channelid", "chinfo"],
    category: "owner",
    description: "Get WhatsApp channel info from link",
    usage: ".idch https://whatsapp.com/channel/...",
    ownerOnly: true,
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      const option = args[0];
      const sendOptions = {
        quoted: msg,
      };
      if (!option || !option.includes("whatsapp.com/channel/")) {
        return sock.sendMessage(
          chatId,
          {
            text: "🔗 *Usage:* .idch https://whatsapp.com/channel/xxxxx",
          },
          sendOptions,
        );
      }
      try {
        const value = option.split("whatsapp.com/channel/")[1];
        const newsletterMetadataResult = await sock.newsletterMetadata("invite", value);
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "📢 *Channel Info*\n\n" +
              ("🆔 *ID:* " + newsletterMetadataResult.id + "\n") +
              ("👤 *Name:* " + newsletterMetadataResult.name + "\n") +
              ("👥 *Followers:* " + newsletterMetadataResult.subscribers + "\n") +
              ("✔️ *Verified:* " +
                (newsletterMetadataResult.verification === "VERIFIED" ? "Yes ✅" : "No ❌") +
                "\n\n> " +
                config.footer),
          },
          sendOptions2,
        );
      } catch (err) {
        const content = {
          text: "❌ *Failed to fetch channel info:* " + err.message,
        };
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions2);
      }
    },
  },
  {
    command: "listonline",
    aliases: ["onlinelist", "whosonline"],
    category: "owner",
    description: "List online members in a group",
    usage: ".listonline",
    ownerOnly: true,
    groupOnly: true,
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      const content = {
        text: "🟢",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      try {
        const groupMetadataResult = await sock.groupMetadata(chatId);
        const length = groupMetadataResult.participants.length;
        const botJid = sock.user.id.split(":")[0] + "@s.whatsapp.net";
        let items = [botJid];
        if (sock.store?.presences?.[chatId]) {
          for (const [item, item2] of Object.entries(sock.store.presences[chatId])) {
            if (item2.lastKnownPresence === "available" && !items.includes(item)) {
              items.push(item);
            }
          }
        }
        items = [...new Set(items)];
        let text2 =
          "🟢 *Online Members*\n\n📊 *Group:* " +
          groupMetadataResult.subject +
          "\n👥 *Total:* " +
          length +
          "\n🟢 *Online:* " +
          items.length +
          "\n\n";
        items.forEach((senderId, entry2) => {
          text2 +=
            (senderId === botJid ? "🤖" : "👤") +
            " " +
            (entry2 + 1) +
            ". @" +
            senderId.split("@")[0] +
            "\n";
        });
        text2 += "\n> " + config.footer;
        const content2 = {
          text: text2,
          mentions: items,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions);
        const content3 = {
          text: "✅",
          key: msg.key,
        };
        const options2 = {
          react: content3,
        };
        await sock.sendMessage(chatId, options2);
      } catch (err) {
        const content2 = {
          text: "❌ *Error:* " + err.message,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions);
        const content3 = {
          text: "❌",
          key: msg.key,
        };
        const options2 = {
          react: content3,
        };
        await sock.sendMessage(chatId, options2);
      }
    },
  },
  {
    command: "tgstickers",
    aliases: ["telestickers", "tgs2wa"],
    category: "tools",
    description: "Convert Telegram sticker pack to WhatsApp stickers",
    usage: ".tgstickers https://t.me/addstickers/PackName",
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      const option = args[0];
      if (!option || !option.includes("t.me/addstickers/")) {
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *Usage:* .tgstickers https://t.me/addstickers/PackName",
          },
          sendOptions,
        );
      }
      const content = {
        text: "⏳",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      try {
        const value = option.split("/addstickers/")[1];
        const text = "8041800861:AAEpSfx3seoEgnjA66jYPTuqZ9sB0eBPnbQ";
        const { data } = await axios.get(
          "https://api.telegram.org/bot" + text + "/getStickerSet?name=" + value,
        );
        const sendOptions = {
          quoted: msg,
        };
        if (!data.ok) {
          return sock.sendMessage(
            chatId,
            {
              text: "❌ *Failed to fetch sticker pack*",
            },
            sendOptions,
          );
        }
        const stickers = data.result.stickers;
        const content2 = {
          text: "✅ *Found " + stickers.length + " stickers. Sending...*",
        };
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions2);
        for (const value2 of stickers) {
          try {
            const cached = await axios.get(
              "https://api.telegram.org/bot" + text + "/getFile?file_id=" + value2.file_id,
            );
            const value3 =
              "https://api.telegram.org/file/bot" + text + "/" + cached.data.result.file_path;
            const data2 = (
              await axios.get(value3, {
                responseType: "arraybuffer",
              })
            ).data;
            const sendOptions3 = {
              quoted: msg,
            };
            await sock.sendMessage(
              chatId,
              {
                sticker: Buffer.from(data2),
              },
              sendOptions3,
            );
            await callback(1500);
          } catch {}
        }
        const content3 = {
          text: "✅",
          key: msg.key,
        };
        const options2 = {
          react: content3,
        };
        await sock.sendMessage(chatId, options2);
      } catch (err) {
        const content2 = {
          text: "❌ *Error:* " + err.message,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions);
      }
    },
  },
  {
    command: "tempmail2",
    aliases: ["tmpmail", "disposablemail"],
    category: "tools",
    description: "Generate a temporary email address",
    usage: ".tempmail2",
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      try {
        const { data } = await axios.get("https://apis.HansTz.my.id/temp-mail", {
          timeout: 10000,
        });
        const sendOptions = {
          quoted: msg,
        };
        if (!data.success) {
          return sock.sendMessage(
            chatId,
            {
              text: "❌ *Failed to generate temp mail*",
            },
            sendOptions,
          );
        }
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "📧 *Temporary Email*\n\n" +
              ("✉️ *Email:* " + data.email + "\n") +
              ("🆔 *Session:* `" + data.session_id + "`\n\n") +
              ("📬 *Check inbox:* .tmpmailinbox " + data.session_id + "\n\n> " + config.footer),
          },
          sendOptions2,
        );
      } catch (err) {
        const content = {
          text: "❌ *Error:* " + err.message,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
    },
  },
  {
    command: "tmpmailinbox",
    aliases: ["tempmail-inbox", "mailbox"],
    category: "tools",
    description: "Check temporary email inbox",
    usage: ".tmpmailinbox <session_id>",
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      const sendOptions = {
        quoted: msg,
      };
      if (!args[0]) {
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *Usage:* .tmpmailinbox <session_id>",
          },
          sendOptions,
        );
      }
      try {
        const { data } = await axios.get(
          "https://apis.HansTz.my.id/temp-mail/inbox?id=" + args[0],
          {
            timeout: 10000,
          },
        );
        const sendOptions2 = {
          quoted: msg,
        };
        if (!data.success) {
          return sock.sendMessage(
            chatId,
            {
              text: "❌ *Failed to fetch inbox*",
            },
            sendOptions2,
          );
        }
        const sendOptions3 = {
          quoted: msg,
        };
        if (!data.messages?.length) {
          return sock.sendMessage(
            chatId,
            {
              text: "📭 *Inbox is empty*",
            },
            sendOptions3,
          );
        }
        const joined = data.messages
          .slice(0, 5)
          .map(
            (item, item2) =>
              "📧 *Message " +
              (item2 + 1) +
              "*\n" +
              ("From: " + item.fromAddr + "\n") +
              ("Subject: " + (item.subject || "No subject") + "\n") +
              ("Preview: " + (item.text || "").substring(0, 150) + "..."),
          )
          .join("\n\n");
        const content = {
          text: "📬 *Inbox*\n\n" + joined + "\n\n> " + config.footer,
        };
        const sendOptions4 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions4);
      } catch (err) {
        const content = {
          text: "❌ *Error:* " + err.message,
        };
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions2);
      }
    },
  },
  {
    command: "spam",
    aliases: ["bomb", "msgbomb"],
    category: "owner",
    description: "Spam a number with messages (owner only)",
    usage: ".spam number,message,count",
    ownerOnly: true,
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      const text = extra.rawText || "";
      const mapped = text.split(",").map((item4) => item4?.trim());
      const [, item, item2, item3] = [
        mapped[0],
        mapped[0]?.replace(/^\S+\s*/, ""),
        mapped[1],
        mapped[2],
      ];
      const replace = mapped[0]?.split(" ").slice(1).join(" ");
      const value = mapped[1];
      const minResult = Math.min(parseInt(mapped[2]) || 5, 1000);
      if (!replace || !value) {
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "📌 *Usage:* .spam number,message,count\n\n_Example: .spam 263719647303,Hello!,10_",
          },
          sendOptions,
        );
      }
      const cleanNumber = replace.replace(/[^0-9]/g, "") + "@s.whatsapp.net";
      const content = {
        text: "💣 *Spamming " + replace + " with " + minResult + " messages...*",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      for (let count = 0; count < minResult; count++) {
        const content2 = {
          text: value,
        };
        await sock.sendMessage(cleanNumber, content2);
        await callback(700);
      }
      const content2 = {
        text: "✅ *Spam complete — " + minResult + " messages sent*",
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions2);
    },
  },
];
