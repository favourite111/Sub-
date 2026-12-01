// Powered by Mr Frank
module.exports = {
  command: "joinrequests",
  aliases: ["gcreqs", "groupreqs", "pendingjoins", "approvejoin", "rejectjoin"],
  category: "group",
  description: "View, approve or reject group join requests",
  usage: ".joinrequests — list pending\n.approvejoin <number|all>\n.rejectjoin <number|all>",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const lower = (extra.rawText || "").toLowerCase();
    const startsWith = lower.startsWith(".approvejoin");
    const startsWithResult = lower.startsWith(".rejectjoin");
    if (!startsWith && !startsWithResult) {
      try {
        const groupRequestParticipantsListRe = await sock.groupRequestParticipantsList(chatId);
        if (!groupRequestParticipantsListRe || groupRequestParticipantsListRe.length === 0) {
          const content = {
            text: "📋 *Join Requests*\n\n_No pending join requests._",
            ...options,
          };
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(chatId, content, sendOptions);
        }
        const joined = groupRequestParticipantsListRe
          .map((item, item2) => item2 + 1 + ". +" + item.jid.split("@")[0])
          .join("\n");
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text:
              "╔═══════════════════════╗\n║   📋 *JOIN REQUESTS*    ║\n╚═══════════════════════╝\n\n" +
              (joined + "\n\n") +
              "──────────────────────────\n" +
              ("*Total:* " + groupRequestParticipantsListRe.length + " pending\n\n") +
              "• `.approvejoin all` — approve all\n• `.rejectjoin all` — reject all\n• `.approvejoin 923001234567` — approve one",
            ...options,
          },
          sendOptions,
        );
      } catch (err) {
        const content = {
          text: "❌ Failed to fetch requests: " + err.message,
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
    }
    const value = startsWith ? "approve" : "reject";
    const replace = args[0]?.toLowerCase();
    try {
      let items = [];
      if (replace === "all") {
        const groupRequestParticipantsListRe = await sock.groupRequestParticipantsList(chatId);
        if (!groupRequestParticipantsListRe || groupRequestParticipantsListRe.length === 0) {
          const content = {
            text: "⚠️ No pending join requests.",
            ...options,
          };
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(chatId, content, sendOptions);
        }
        items = groupRequestParticipantsListRe.map((item) => item.jid);
      } else if (replace) {
        const cleanNumber = replace.replace(/[^0-9]/g, "");
        items = [cleanNumber + "@s.whatsapp.net"];
      } else {
        const content = {
          text:
            "❌ Provide a number or `all`.\n\nExample: `." +
            (startsWith ? "approvejoin" : "rejectjoin") +
            " all`",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      await sock.groupRequestParticipantsUpdate(chatId, items, value);
      const value2 = startsWith ? "✅" : "❌";
      const value3 = startsWith ? "Approved" : "Rejected";
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            value2 +
            " *" +
            value3 +
            "* " +
            (items.length === 1 ? "+" + items[0].split("@")[0] : items.length + " request(s)"),
          ...options,
        },
        sendOptions,
      );
    } catch (err) {
      console.error("[JOINREQUESTS] Error:", err.message);
      const content = {
        text: "❌ Failed to " + value + ": " + err.message,
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
