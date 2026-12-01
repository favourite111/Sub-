// Powered by Mr Frank
import { createRequire } from "module";
const require = createRequire(import.meta.url);
// api-qasim ships CJS behind an ESM wrapper ("export * from ./index.js"),
// which never re-exports `default` — load the CJS entry explicitly.
const api_qasim = require("api-qasim");
const api_qasim2 = api_qasim;
export default {
  command: "npmstalk",
  aliases: ["npmstlk"],
  category: "stalk",
  description: "Get details about an NPM package",
  usage: ".npmstalk <package-name>",
  async handler(sock, quoted, args, arg) {
    const { chatId } = arg;
    if (!args[0]) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "✳️ Please provide an NPM package name.\n\nExample:\n.npmstalk axios",
        },
        sendOptions,
      );
    }
    try {
      const npmStalkResult = await chatId.npmStalk(args[0]);
      if (!npmStalkResult || !npmStalkResult.result) {
        throw new Error("Package not found or API error.");
      }
      const result = npmStalkResult.result;
      const value =
        typeof result.author === "object" ? result.author.name : result.author || "Unknown";
      const value2 = result.versions ? Object.keys(result.versions).length : 0;
      let text = "┌──「 *NPM PACKAGE INFO* 」\n";
      text += "▢ *🔖Name:* " + result.name + "\n";
      text += "▢ *🔖Creator:* " + value + "\n";
      text += "▢ *👥Total Versions:* " + value2 + "\n";
      text += "▢ *📌Description:* " + (result.description || "No description") + "\n";
      text += "▢ *🧩Repository:* " + (result.repository?.url || "No repository available") + "\n";
      text += "▢ *🌍Homepage:* " + (result.homepage || "No homepage available") + "\n";
      text += "▢ *🏷️Latest:* " + (result["dist-tags"]?.latest || "N/A") + "\n";
      text += "▢ *🔗Link:* https://npmjs.com/package/" + result.name + "\n";
      text += "└────────────";
      const content = {
        text,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("NPM Stalk Error:", err);
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "✳️ Error: Package not found or API issue.",
        },
        sendOptions,
      );
    }
  },
};
