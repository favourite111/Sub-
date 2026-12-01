// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
async function fn(arg, arg2) {
  try {
    await lightweightStore.incrementMessageCount(arg, arg2);
  } catch (err) {
    console.error("Error incrementing message count:", err);
  }
}
async function fn2() {
  try {
    const getAllMessageCountsResult = await lightweightStore.getAllMessageCounts();
    return getAllMessageCountsResult.messageCount || {};
  } catch (err) {
    console.error("Error loading message counts:", err);
    return {};
  }
}
function fn3(arg) {
  console.log("[RANK] saveMessageCounts called (no-op - auto-saved by store)");
}
module.exports = {
  command: "rank",
  aliases: ["top", "topusers", "leaderboard", "ranks"],
  category: "group",
  description: "Show top 5 most active members based on message count",
  usage: ".rank",
  groupOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const value = await fn2();
      const options = value[chatId] || {};
      const options2 = {};
      let participants = null;
      try {
        participants = await sock.groupMetadata(chatId);
        for (const value2 of participants.participants) {
          if (value2.lid) {
            options2[value2.lid] = value2.id;
          }
          if (value2.id) {
            options2[value2.id] = value2.id;
          }
        }
      } catch {}
      const options3 = {};
      for (const [item, item2] of Object.entries(options)) {
        const item3 = options2[item] || item;
        options3[item3] = (options3[item3] || 0) + item2;
      }
      const sliceResult = Object.entries(options3)
        .sort(([, value], [, value2]) => value2 - value)
        .slice(0, 5);
      if (sliceResult.length === 0) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "📊 *No message activity recorded yet*\n\nStart chatting to appear on the leaderboard!",
          },
          sendOptions,
        );
        return;
      }
      const items = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"];
      let text = "🏆 *TOP MEMBERS LEADERBOARD*\n\n";
      for (let count = 0; count < sliceResult.length; count++) {
        const [item, item2] = sliceResult[count];
        const value2 = sock.store?.contacts?.[item];
        const value3 = participants?.participants?.find(
          (arg) => arg.id === item || arg.lid === item,
        );
        const value4 =
          value2?.name ||
          value2?.notify ||
          value3?.notify ||
          value3?.name ||
          (await sock.getName(item)) ||
          (item.includes("@s.whatsapp.net")
            ? "+" + item.replace("@s.whatsapp.net", "")
            : "Unknown");
        text += items[count] + " @" + value4 + "\n💬 " + item2 + " messages\n\n";
      }
      text += "_Keep chatting to climb the ranks!_";
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text,
          mentions: sliceResult.map(([item]) => item),
        },
        sendOptions,
      );
    } catch (err) {
      console.error("Rank Command Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to load leaderboard. Please try again later.",
        },
        sendOptions,
      );
    }
  },
  incrementMessageCount: fn,
  loadMessageCounts: fn2,
  saveMessageCounts: fn3,
};
