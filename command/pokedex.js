// Powered by Mr Frank
module.exports = {
  command: "pokedex",
  aliases: ["pokemon", "poke"],
  category: "info",
  description: "Get information about a Pokémon",
  usage: ".pokedex <pokemon name>",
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
          text: "*Please provide a Pokémon name to search for.*\nExample: `.pokedex pikachu`",
        },
        sendOptions,
      );
    }
    try {
      const text =
        "https://some-random-api.com/pokemon/pokedex?pokemon=" + encodeURIComponent(trimmed);
      const response = await fetch(text);
      const jsonResult = await response.json();
      if (!response.ok) {
        throw jsonResult.error || "Unknown error";
      }
      const trimmed2 = (
        "\n*≡ Name:* " +
        jsonResult.name +
        "\n*≡ ID:* " +
        jsonResult.id +
        "\n*≡ Type:* " +
        (Array.isArray(jsonResult.type) ? jsonResult.type.join(", ") : jsonResult.type) +
        "\n*≡ Abilities:* " +
        (Array.isArray(jsonResult.abilities)
          ? jsonResult.abilities.join(", ")
          : jsonResult.abilities) +
        "\n*≡ Species:* " +
        (Array.isArray(jsonResult.species) ? jsonResult.species.join(", ") : jsonResult.species) +
        "\n*≡ Height:* " +
        jsonResult.height +
        "\n*≡ Weight:* " +
        jsonResult.weight +
        "\n*≡ Experience:* " +
        jsonResult.base_experience +
        "\n*≡ Description:* " +
        jsonResult.description +
        "\n      "
      ).trim();
      const sendOptions = {
        text: trimmed2,
        quoted: msg,
      };
      await sock.sendMessage(chatId, sendOptions);
    } catch (err) {
      console.error("Pokedex Command Error:", err);
      const content = {
        text: "❌ Error: " + err,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
