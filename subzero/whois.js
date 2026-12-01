// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "whois",
  aliases: ["domaininfo"],
  category: "info",
  description: "Get WHOIS information of a domain",
  usage: ".whois <domain>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    let replace = args?.[0]?.trim();
    if (!replace) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Provide a domain.*\nExample: .whois google.com",
        },
        sendOptions,
      );
    }
    replace = replace.replace(/^https?:\/\//i, "");
    try {
      if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(replace)) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Invalid domain provided.",
          },
          sendOptions,
        );
      }
      const text =
        "https://discardapi.dpdns.org/api/tools/whois?apikey=guru&domain=" +
        encodeURIComponent(replace);
      const { data } = await axios.get(text, {
        timeout: 10000,
      });
      if (!data?.status || !data.result?.domain) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Could not fetch WHOIS information.",
          },
          sendOptions,
        );
      }
      const { domain, registrar, registrant, technical } = data.result;
      const value =
        "🌐 *WHOIS Information*\n\n" +
        ("• Domain: " + domain.domain + "\n") +
        ("• Name: " + domain.name + "\n") +
        ("• Extension: ." + domain.extension + "\n") +
        ("• WHOIS Server: " + domain.whois_server + "\n") +
        ("• Status: " + domain.status.join(", ") + "\n") +
        ("• Name Servers: " + domain.name_servers.join(", ") + "\n") +
        ("• Created: " + domain.created_date_in_time + "\n") +
        ("• Updated: " + domain.updated_date_in_time + "\n") +
        ("• Expires: " + domain.expiration_date_in_time + "\n\n") +
        ("🏢 Registrar: " + registrar.name + "\n") +
        ("📞 Phone: " + registrar.phone + "\n") +
        ("📧 Email: " + registrar.email + "\n") +
        ("🔗 Website: " + registrar.referral_url + "\n\n") +
        ("👤 Registrant: " + (registrant.organization || "N/A") + "\n") +
        ("🌍 Country: " + (registrant.country || "N/A") + "\n") +
        ("📧 Email: " + (registrant.email || "N/A") + "\n\n") +
        ("⚙ Technical Email: " + (technical.email || "N/A"));
      const content = {
        text: value,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("WHOIS plugin error:", err);
      if (err.code === "ECONNABORTED") {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ Request timed out. The API may be slow or unreachable.",
          },
          sendOptions,
        );
      } else {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to fetch WHOIS information.",
          },
          sendOptions,
        );
      }
    }
  },
};
