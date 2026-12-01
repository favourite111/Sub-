// Powered by Mr Frank
import { createRequire } from "module";
const require = createRequire(import.meta.url);
// api-qasim ships CJS behind an ESM wrapper ("export * from ./index.js"),
// which never re-exports `default` — load the CJS entry explicitly.
const api_qasim = require("api-qasim");
const api_qasim2 = api_qasim;
export default {
  command: "trends",
  aliases: ["trend", "trending"],
  category: "info",
  description: "Get trending topics from a country.",
  usage: ".trends <country-name>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const trimmed = args.join(" ").trim();
      if (!trimmed) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "*Please provide a country name.*\nExample: .trends Pakistan or .trends South-Africa",
          },
          sendOptions,
        );
        return;
      }
      const trendtwitResult = await api_qasim2.trendtwit(trimmed);
      if (!trendtwitResult) {
        throw new Error("No data received");
      }
      let text = "*Trending topics in " + trimmed + ":*\n\n";
      if (typeof trendtwitResult === "string") {
        text += trendtwitResult;
      } else if (
        trendtwitResult.result &&
        Array.isArray(trendtwitResult.result) &&
        trendtwitResult.result.length
      ) {
        trendtwitResult.result.forEach((entry, entry2) => {
          if (entry.hastag && entry.tweet) {
            text += entry2 + 1 + ". " + entry.hastag + " - " + entry.tweet + "\n";
          }
        });
      } else {
        throw new Error("No trending data found");
      }
      const content = {
        text,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error in trendsCommand:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch trending topics. Please try again later.",
        },
        sendOptions,
      );
    }
  },
};
