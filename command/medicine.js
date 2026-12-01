// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "medicine",
  aliases: ["drug", "medinfo", "druginfo", "med"],
  category: "info",
  description: "Get medicine/drug info: uses, side effects, warnings",
  usage: ".medicine aspirin\n.medicine paracetamol",
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "💊 *Medicine Info*\n\n*Usage:* `.medicine <name>`\n\n*Examples:*\n• `.medicine aspirin`\n• `.medicine paracetamol`\n• `.medicine amoxicillin`\n• `.medicine ibuprofen`\n• `.medicine metformin`\n\n⚠️ _Information is from FDA database. Always consult a doctor._",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    const content = {
      text: "🔍 Looking up *" + trimmed + "*...",
      ...channelInfo,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    try {
      const cached = await axios.get(
        "https://api.fda.gov/drug/label.json?search=" + encodeURIComponent(trimmed) + "&limit=1",
        {
          timeout: 15000,
        },
      );
      const value = cached.data.results?.[0];
      if (!value) {
        const content2 = {
          text:
            "❌ No information found for: *" +
            trimmed +
            "*\n\nTry the generic name (e.g. paracetamol instead of Panadol)",
          ...channelInfo,
        };
        const sendOptions2 = {
          quoted,
        };
        return await sock.sendMessage(chatId, content2, sendOptions2);
      }
      const options = value.openfda || {};
      const trimmed2 = options.brand_name?.[0] || trimmed;
      const text = options.generic_name?.[0] || "N/A";
      const text2 = options.manufacturer_name?.[0] || "N/A";
      const text3 = options.route?.[0] || "N/A";
      const text4 = options.substance_name?.[0] || "N/A";
      const callback = (arg2, arg3 = 400) => {
        if (!arg2) {
          return "N/A";
        }
        const value2 = Array.isArray(arg2) ? arg2[0] : arg2;
        const trimmed3 = value2.replace(/\n+/g, " ").replace(/\s+/g, " ").trim();
        if (trimmed3.length > arg3) {
          return trimmed3.substring(0, arg3) + "...";
        } else {
          return trimmed3;
        }
      };
      const callbackResult = callback(value.purpose, 300);
      const callbackResult2 = callback(value.indications_and_usage, 400);
      const callbackResult3 = callback(value.warnings, 400);
      const callbackResult4 = callback(value.adverse_reactions, 400);
      const callbackResult5 = callback(value.dosage_and_administration, 300);
      const callbackResult6 = callback(value.storage_and_handling, 200);
      let text5 = "💊 *" + trimmed2 + "*\n";
      if (text !== "N/A") {
        text5 += "_(" + text + ")_\n";
      }
      text5 += "\n";
      if (text4 !== "N/A") {
        text5 += "🧪 *Active Substance:* " + text4 + "\n";
      }
      text5 += "🏭 *Manufacturer:* " + text2 + "\n";
      text5 += "💉 *Route:* " + text3 + "\n\n";
      if (callbackResult !== "N/A") {
        text5 += "🎯 *Purpose:*\n" + callbackResult + "\n\n";
      }
      if (callbackResult2 !== "N/A") {
        text5 += "✅ *Uses:*\n" + callbackResult2 + "\n\n";
      }
      if (callbackResult5 !== "N/A") {
        text5 += "📏 *Dosage:*\n" + callbackResult5 + "\n\n";
      }
      if (callbackResult3 !== "N/A") {
        text5 += "⚠️ *Warnings:*\n" + callbackResult3 + "\n\n";
      }
      if (callbackResult4 !== "N/A") {
        text5 += "🔴 *Side Effects:*\n" + callbackResult4 + "\n\n";
      }
      if (callbackResult6 !== "N/A") {
        text5 += "📦 *Storage:* " + callbackResult6 + "\n\n";
      }
      text5 += "⚕️ _Always consult a qualified doctor before taking any medication._";
      const content2 = {
        text: text5,
        ...channelInfo,
      };
      const sendOptions2 = {
        quoted,
      };
      await sock.sendMessage(chatId, content2, sendOptions2);
    } catch (err) {
      if (err.response?.status === 404) {
        const content2 = {
          text:
            "❌ Medicine not found: *" + trimmed + "*\n\nTry using the generic/scientific name.",
          ...channelInfo,
        };
        const sendOptions2 = {
          quoted,
        };
        return await sock.sendMessage(chatId, content2, sendOptions2);
      }
      const content2 = {
        text: "❌ Failed: " + err.message,
        ...channelInfo,
      };
      const sendOptions2 = {
        quoted,
      };
      await sock.sendMessage(chatId, content2, sendOptions2);
    }
  },
};
