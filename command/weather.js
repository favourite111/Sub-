// Powered by Mr Frank
const axios = require("axios");
const { channelInfo } = require("../utils/messageConfig.js");
module.exports = {
  command: "weather",
  aliases: ["forecast", "climate"],
  category: "info",
  description: "Get the current weather for a specific city!",
  usage: ".weather <city>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const content = {
        text: "*Please provide a place to search.*\nExample: .weather Karachi",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      const text = "060a6bcfa19809c2cd4d97a212b19273";
      const cached = await axios.get(
        "https://api.openweathermap.org/data/2.5/weather?q=" +
          encodeURIComponent(trimmed) +
          "&units=metric&appid=" +
          text,
      );
      const data = cached.data;
      const value =
        "ʜᴇʀᴇ ɪs ʏᴏᴜʀ ᴘʟᴀᴄᴇ ᴡᴇᴀᴛʜᴇʀ\n\n" +
        ("「 🌅 」ᴘʟᴀᴄᴇ: " + data.name + "\n") +
        ("「 🗺️ 」ᴄᴏᴜɴᴛʀʏ: " + data.sys.country + "\n") +
        ("「 🌤️ 」ᴠɪᴇᴡ: " + data.weather[0].description + "\n") +
        ("「 🌡️ 」ᴛᴇᴍᴘᴇʀᴀᴛᴜʀᴇ: " + data.main.temp + "°C\n") +
        ("「 💠 」ᴍɪɴɪᴍᴜᴍ ᴛᴇᴍᴘᴇʀᴀᴛᴜʀᴇ: " + data.main.temp_min + "°C\n") +
        ("「 🔥 」ᴍᴀxɪᴍᴜᴍ ᴛᴇᴍᴘᴇʀᴀᴛᴜʀᴇ: " + data.main.temp_max + "°C\n") +
        ("「 💦 」ʜᴜᴍɪᴅɪᴛʏ: " + data.main.humidity + "%\n") +
        ("「 🌬️ 」ᴡɪɴᴅ sᴘᴇᴇᴅ: " + data.wind.speed + " km/h");
      const content = {
        text: value,
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Weather plugin error:", err);
      const content = {
        text: "❌ Sorry, I could not fetch the weather. Make sure the place name is correct.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
