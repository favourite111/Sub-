// Powered by Mr Frank
import { createRequire } from "module";
const require = createRequire(import.meta.url);
// api-qasim ships CJS behind an ESM wrapper ("export * from ./index.js"),
// which never re-exports `default` — load the CJS entry explicitly.
const api_qasim = require("api-qasim");
const api_qasim2 = api_qasim;
import { channelInfo } from "../lib/messageConfig.js";
export default {
  command: "wattpad",
  aliases: ["wattpadsearch", "searchwattpad"],
  category: "search",
  description: "Search for stories on Wattpad!",
  usage: ".wattpad <query>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Please provide a query (e.g., story title, author, or tag).*\nExample: .wattpad The Hunger Games",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    try {
      const wattpadResult = await api_qasim2.wattpad(trimmed);
      if (!Array.isArray(wattpadResult) || wattpadResult.length === 0) {
        throw new Error("No results found for your query.");
      }
      const joined = wattpadResult
        .slice(0, 9)
        .map((item, item2) => {
          const text = item.judul || "No title available";
          const text2 = item.dibaca || "No reads available";
          const text3 = item.divote || "No votes available";
          const text4 = item.thumb || "";
          const text5 = item.link || "No link available";
          return (
            item2 +
            1 +
            ". *" +
            text +
            "*\n*Reads*: " +
            text2 +
            "\n*Votes*: " +
            text3 +
            "\nRead more: " +
            text5 +
            (text4 ? "\n" + text4 : "")
          );
        })
        .join("\n\n");
      const content = {
        text: '*Search Results For "' + trimmed + '":*\n\n' + joined,
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      const content = {
        text: "❌ An error occurred: " + (err.message || err),
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
