// Powered by Mr Frank
module.exports = {
  command: "privacy",
  aliases: ["setprivacy", "pvcy", "pri"],
  category: "menu",
  description: "Manage all WhatsApp privacy settings, block/unblock users",
  usage: ".privacy — show menu",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const option = args[0]?.toLowerCase();
    const replace = args[1]?.toLowerCase();
    if (!option) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "╔══════════════╗\n║🔒*PRIVACY SETTING*║\n╚══════════════╝\n📌 *Usage:* `.pvcy <set> <val>`\n\n────────────────────\n*⚙️ PRIVACY CONTROLS*\n\n👁️ *lastseen* — `all` `contacts` `blacklist` `none`\n\n🟢 *online* — `all` `match_last_seen`\n\n🖼️ *profile* — `all` `contacts` `blacklist` `none`\n\n📊 *status* — `all` `contacts` `blacklist` `none`\n\n✅ *receipts* — `all` `none`\n\n👥 *groups* — `all` `contacts` `blacklist`\n\n⏳ *timer* — `off` `24h` `7d` `90d`\n\n*🚫 BLOCK CONTROLS*\n\n🔴 *block* — `<number>` or reply to msg\n\n🟢 *unblock* — `<number>` or reply to msg\n\n📋 *blocklist* — view blocked users\n\n*📊 INFO*\n🔍 *status* — view privacy settings\n────────────────────\n\n💡 *Examples:*\n› `.privacy lastseen all`\n\n› `.privacy receipts none`\n\n› `.privacy timer 7d`\n\n› `.privacy block 923001234567`\n\n› `.privacy blocklist`\n\n› `.privacy status`",
          ...options,
        },
        sendOptions,
      );
    }
    if (option === "status") {
      try {
        const fetchPrivacySettingsResult = await sock.fetchPrivacySettings(true);
        const callback = (arg) => (arg ? "`" + arg + "`" : "`unknown`");
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text:
              "╔═══════════════╗\n║🔒*CURRENT PRIVACY*║\n╚═══════════════╝\n\n" +
              ("👁️ *Last Seen:* " + callback(fetchPrivacySettingsResult.last) + "\n\n") +
              ("🟢 *Online:* " + callback(fetchPrivacySettingsResult.online) + "\n\n") +
              ("🖼️ *Profile Pic:* " + callback(fetchPrivacySettingsResult.profile) + "\n\n") +
              ("📊 *Status:* " + callback(fetchPrivacySettingsResult.status) + "\n\n") +
              ("✅ *Read Receipts:* " +
                callback(fetchPrivacySettingsResult.readreceipts) +
                "\n\n") +
              ("👥 *Groups Add:* " + callback(fetchPrivacySettingsResult.groupadd) + "\n\n") +
              "_Use `.pvcy <set> <value>` to change_",
            ...options,
          },
          sendOptions,
        );
      } catch (err) {
        const content = {
          text: "❌ Failed to fetch settings: " + err.message,
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
    }
    if (option === "blocklist") {
      try {
        const fetchBlocklistResult = await sock.fetchBlocklist();
        if (!fetchBlocklistResult || fetchBlocklistResult.length === 0) {
          const content = {
            text: "📋 *Block List*\n\n_No blocked users._",
            ...options,
          };
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(chatId, content, sendOptions);
        }
        const joined = fetchBlocklistResult
          .map((senderId, item2) => item2 + 1 + ". +" + senderId.split("@")[0])
          .join("\n");
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text:
              "╔═════════════╗\n║🚫 *BLOCK LIST*   ║\n╚═════════════╝\n\n" +
              (joined + "\n\n") +
              "────────────────────\n" +
              ("*Total:* " + fetchBlocklistResult.length + " blocked user(s)"),
            ...options,
          },
          sendOptions,
        );
      } catch (err) {
        const content = {
          text: "❌ Failed to fetch block list: " + err.message,
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
    }
    if (option === "block" || option === "unblock") {
      let split = null;
      const participant = msg.message?.extendedTextMessage?.contextInfo?.participant;
      if (participant) {
        const number = participant.split("@")[0].split(":")[0];
        split = number + "@s.whatsapp.net";
      }
      if (!split && replace) {
        const cleanNumber = replace.replace(/[^0-9]/g, "");
        if (cleanNumber.length >= 7) {
          split = cleanNumber + "@s.whatsapp.net";
        }
      }
      if (!split && !chatId.endsWith("@g.us")) {
        split = chatId;
      }
      if (!split) {
        const content = {
          text: "❌ Provide a number or reply to a message.\n\nExample: `.privacy block 923001234567`",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      try {
        await sock.updateBlockStatus(split, option);
        const value2 = option === "block" ? "🚫" : "✅";
        const value3 = option === "block" ? "Blocked" : "Unblocked";
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: value2 + " *" + value3 + "* +" + split.split("@")[0],
            ...options,
          },
          sendOptions,
        );
      } catch (err) {
        const content = {
          text: "❌ Failed to " + option + ": " + err.message,
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
    }
    if (option === "timer") {
      const options2 = {
        off: 0,
        0: 0,
        "24h": 86400,
        "1d": 86400,
        "7d": 604800,
        "1w": 604800,
        "90d": 7776000,
        "3m": 7776000,
      };
      if (!replace || !(replace in options2)) {
        const content = {
          text: "❌ Choose: `off` `24h` `7d` `90d`\n\nExample: `.privacy timer 7d`",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      try {
        await sock.updateDefaultDisappearingMode(options2[replace]);
        const value2 =
          replace === "off" || replace === "0" ? "disabled" : "set to *" + replace + "*";
        const content = {
          text: "⏳ Default disappearing timer " + value2,
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      } catch (err) {
        const content = {
          text: "❌ Failed to set timer: " + err.message,
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
    }
    const options2 = {
      lastseen: {
        fn: (arg) => sock.updateLastSeenPrivacy(arg),
        allowed: ["all", "contacts", "contact_blacklist", "blacklist", "none"],
        label: "Last Seen",
      },
      online: {
        fn: (arg) => sock.updateOnlinePrivacy(arg),
        allowed: ["all", "match_last_seen"],
        label: "Online Status",
      },
      profile: {
        fn: (arg) => sock.updateProfilePicturePrivacy(arg),
        allowed: ["all", "contacts", "contact_blacklist", "blacklist", "none"],
        label: "Profile Picture",
      },
      status: {
        fn: (arg) => sock.updateStatusPrivacy(arg),
        allowed: ["all", "contacts", "contact_blacklist", "blacklist", "none"],
        label: "Status",
      },
      receipts: {
        fn: (arg) => sock.updateReadReceiptsPrivacy(arg),
        allowed: ["all", "none"],
        label: "Read Receipts",
      },
      groups: {
        fn: (arg) => sock.updateGroupsAddPrivacy(arg),
        allowed: ["all", "contacts", "contact_blacklist", "blacklist"],
        label: "Groups Add",
      },
    };
    const value2 = options2[option];
    if (!value2) {
      const content = {
        text: "❌ Unknown option: *" + option + "*\n\nUse `.privacy` to see all commands.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    if (!replace || !value2.allowed.includes(replace)) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text:
            "❌ Invalid value for *" +
            option +
            "*\n\nAllowed: " +
            value2.allowed
              .filter((item) => item !== "contact_blacklist")
              .map((item) => "`" + item + "`")
              .join(" "),
          ...options,
        },
        sendOptions,
      );
    }
    const value3 = replace === "blacklist" ? "contact_blacklist" : replace;
    try {
      await value2.fn(value3);
      const content = {
        text: "✅ *" + value2.label + "* set to `" + replace + "`",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("[PRIVACY] Error:", err.message);
      const content = {
        text: "❌ Failed to update " + value2.label + ": " + err.message,
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
