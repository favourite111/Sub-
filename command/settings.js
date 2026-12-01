const isOwnerOrSudo = require("../utils/isOwner.js");
const { getChatbot, getWelcome, getGoodbye, getAntitag } = require("../utils/index.js");
const store = require("../utils/lightweight_store.js");
const { cleanJid } = require("../utils/isOwner.js");
module.exports = {
  command: "settings",
  aliases: ["config", "setting"],
  category: "owner",
  description: "Show all bot settings with toggle status and usage guide",
  usage: ".settings | .settings group | .settings global",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = msg.key.participant || msg.key.remoteJid;
    try {
      const isOwnerOrSudoResult = await isOwnerOrSudo(remoteJid, sock, chatId);
      const fromMe = msg.key.fromMe;
      if (!fromMe && !isOwnerOrSudoResult) {
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ *Access Denied:* Only Owner/Sudo can view settings.",
          },
          {
            quoted: msg,
          },
        );
      }
      const endsWith = chatId.endsWith("@g.us");
      const lower = (args[0] || "").toLowerCase();

      // ── Load global settings ─────────────────────────────────────────
      const [
        botMode,
        autoStatus,
        autoread,
        autotyping,
        pmblocker,
        anticall,
        autoReaction,
        mention,
        stealthMode,
        autoBio,
        antidelete,
        antiedit,
        antiviewonce,
        autodownload,
        autoreplies,
        buttonmode,
      ] = await Promise.all([
        store.getBotMode(),
        store.getSetting("global", "autoStatus"),
        store.getSetting("global", "autoread"),
        store.getSetting("global", "autotyping"),
        store.getSetting("global", "pmblocker"),
        store.getSetting("global", "anticall"),
        store.getSetting("global", "autoReaction"),
        store.getSetting("global", "mention"),
        store.getSetting("global", "stealthMode"),
        store.getSetting("global", "autoBio"),
        store.getSetting("global", "antidelete"),
        store.getSetting("global", "antiedit"),
        store.getSetting("global", "antiviewonce"),
        store.getSetting("global", "autodownload"),
        store.getSetting("global", "autoreplies"),
        store.getSetting("global", "buttonmode"),
      ]);

      // cmdreact stored in userGroupData.json
      const value = require("fs");
      let flag = true;
      try {
        const parsed = JSON.parse(value.readFileSync("./data/userGroupData.json", "utf-8"));
        flag = parsed.autoReaction ?? true;
      } catch {
        flag = true;
      }
      const callback = (arg) => (arg ? "✅" : "❌");

      // ── Helper: build a setting row ──────────────────────────────────
      const callback2 = (arg, arg2, arg3, arg4, arg5) =>
        `┃ ${callback(arg3)} ${arg} *${arg2}*\n┃    ╰ \`${arg4}\` — ${arg5}\n`;

      // ── GLOBAL SETTINGS SECTION ──────────────────────────────────────
      let text = `╭━〔 \`\`\`SUBZERO MD — SETTINGS\`\`\` 〕━┈\n`;
      text += `┃\n`;
      text += `┃ 👤 *User:* @${cleanJid(remoteJid)}\n`;
      text += `┃ 🤖 *Bot Mode:* ${botMode.toUpperCase()}\n`;
      text += `┃    ╰ \`.mode public|private|inbox\` — change mode\n`;
      text += `┃\n`;
      if (!lower || lower === "global") {
        text += `┣━〔 *🌐 GLOBAL TOGGLES* 〕━┈\n`;
        text += `┃\n`;
        text += callback2(
          "📊",
          "Auto Status View",
          autoStatus?.enabled,
          ".autostatus on|off",
          "view & react to statuses",
        );
        text += callback2(
          "👁️",
          "Auto Read",
          autoread?.enabled,
          ".autoread on|off",
          "auto-read all messages",
        );
        text += callback2(
          "⌨️",
          "Auto Typing",
          autotyping?.enabled,
          ".autotyping on|off",
          "show typing indicator",
        );
        text += callback2(
          "🚫",
          "PM Blocker",
          pmblocker?.enabled,
          ".pmblocker on|off",
          "block private messages",
        );
        text += callback2(
          "📵",
          "Anti Call",
          anticall?.enabled,
          ".anticall on|off",
          "reject incoming calls",
        );
        text += callback2(
          "⚡",
          "Auto React",
          autoReaction?.enabled,
          ".autoreact on|off",
          "react to every message",
        );
        text += callback2("💬", "Cmd Reactions", flag, ".creact on|off", "react on command usage");
        text += callback2(
          "🕵️",
          "Stealth Mode",
          stealthMode?.enabled,
          ".stealthmode on|off",
          "hide online/read status",
        );
        text += callback2(
          "📝",
          "Auto Bio",
          autoBio?.enabled,
          ".autobio on|off",
          "auto-rotate profile bio",
        );
        text += callback2(
          "🔔",
          "Mention Alert",
          mention?.enabled,
          ".mention on|off",
          "alert when mentioned",
        );
        text += callback2(
          "🗑️",
          "Anti Delete",
          antidelete?.enabled,
          ".antidelete on|off",
          "recover deleted messages",
        );
        text += callback2(
          "✏️",
          "Anti Edit",
          !!antiedit?.mode && antiedit.mode !== "off",
          ".antiedit on|chat|private|off",
          "detect edited messages",
        );
        text += callback2(
          "👁️",
          "Anti View-Once",
          antiviewonce?.enabled,
          ".antiviewonce on|off",
          "save view-once media",
        );
        text += callback2(
          "⬇️",
          "Auto Download",
          !!autodownload?.groups || !!autodownload?.private,
          ".autodl on|off|groups|private",
          "auto-save media links",
        );
        text += callback2(
          "↩️",
          "Auto Reply",
          !!autoreplies && !!Object.keys(autoreplies || {}).length,
          ".autoreply on|off",
          "keyword auto-responses",
        );
        text += callback2(
          "🔘",
          "Button Mode",
          buttonmode?.enabled,
          ".buttonmode on|off",
          "interactive buttons on replies",
        );
        text += `┃\n`;
      }

      // ── GROUP SETTINGS SECTION ───────────────────────────────────────
      if ((!lower || lower === "group") && endsWith) {
        const getAllSettingsResult = await store.getAllSettings(chatId);
        const options = getAllSettingsResult.antilink || {
          enabled: false,
        };
        const options2 = getAllSettingsResult.antibadword || {
          enabled: false,
        };
        const options3 = getAllSettingsResult.antispam || {
          enabled: false,
        };
        const getAntitagResult = await getAntitag(chatId, "on");
        const getChatbotResult = await getChatbot(chatId);
        const getWelcomeResult = await getWelcome(chatId);
        const getGoodbyeResult = await getGoodbye(chatId);
        const flag2 = getChatbotResult === true || getChatbotResult?.enabled || false;
        const value2 =
          getWelcomeResult !== null && getWelcomeResult !== undefined && getWelcomeResult !== false;
        const value3 =
          getGoodbyeResult !== null && getGoodbyeResult !== undefined && getGoodbyeResult !== false;
        text += `┣━〔 *👥 GROUP TOGGLES* 〕━┈\n`;
        text += `┃\n`;
        text += callback2(
          "🔗",
          "Anti Link",
          options.enabled,
          ".antilink on|off|set",
          "block links in group",
        );
        text += callback2(
          "🤬",
          "Anti Bad Word",
          options2.enabled,
          ".antibadword on|off",
          "filter bad words",
        );
        text += callback2(
          "🏷️",
          "Anti Tag",
          !!getAntitagResult,
          ".antitag on|off|set",
          "block mass tagging",
        );
        text += callback2(
          "🛡️",
          "Anti Spam",
          options3.enabled,
          ".antispam on|off",
          "flood/spam protection",
        );
        text += callback2("🤖", "Chatbot", flag2, ".chatbot on|off", "AI chat in group");
        text += callback2("👋", "Welcome", value2, ".welcome on|off|message", "greet new members");
        text += callback2(
          "👋",
          "Goodbye",
          value3,
          ".goodbye on|off|message",
          "farewell leaving members",
        );
        text += `┃\n`;
      } else if ((!lower || lower === "group") && !endsWith) {
        text += `┃ 💡 _Run in a group to see group toggles._\n┃\n`;
      }
      text += `╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━┈`;
      await sock.sendMessage(
        chatId,
        {
          text,
          mentions: [remoteJid],
          contextInfo: {
            externalAdReply: {
              title: "SUBZERO MD — SETTINGS",
              body: "All toggles & usage guide",
              thumbnailUrl: "https://mrfrankk-cdn.hf.space/v6/m1.png",
              mediaType: 1,
              renderLargerThumbnail: true,
            },
          },
        },
        {
          quoted: msg,
        },
      );
    } catch (error) {
      console.error("Settings Command Error:", error);
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Error: Failed to load settings.",
        },
        {
          quoted: msg,
        },
      );
    }
  },
};
