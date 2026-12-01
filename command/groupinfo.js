// Powered by Mr Frank
module.exports = {
  command: "groupinfo",
  aliases: ["ginfo", "gcinfo", "infogroup"],
  category: "group",
  description: "Display detailed group information",
  usage: ".groupinfo",
  groupOnly: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    try {
      const groupMetadataResult = await sock.groupMetadata(chatId);
      let value;
      try {
        value = await sock.profilePictureUrl(chatId, "image");
      } catch {
        value = "https://i.imgur.com/2wzGhpF.jpeg";
      }
      const participants = groupMetadataResult.participants;
      const filtered = participants.filter((item) => item.admin);
      const joined = filtered
        .map((item, item2) => item2 + 1 + ". @" + item.id.split("@")[0])
        .join("\n");
      const text =
        groupMetadataResult.owner ||
        filtered.find((item) => item.admin === "superadmin")?.id ||
        chatId.split("-")[0] + "@s.whatsapp.net";
      const trimmed = (
        "\n┌──「 *INFO GROUP* 」\n▢ *♻️ID:*\n   • " +
        groupMetadataResult.id +
        "\n▢ *🔖NAME* : \n• " +
        groupMetadataResult.subject +
        "\n▢ *👥Members* :\n• " +
        participants.length +
        "\n▢ *🤿Group Owner:*\n• @" +
        text.split("@")[0] +
        "\n▢ *🕵🏻‍♂️Admins:*\n" +
        joined +
        "\n\n▢ *📌Description* :\n   • " +
        (groupMetadataResult.desc?.toString() || "No description") +
        "\n"
      ).trim();
      const options = {
        url: value,
      };
      await sock.sendMessage(chatId, {
        image: options,
        caption: trimmed,
        mentions: [...filtered.map((item) => item.id), text],
        ...channelInfo,
      });
    } catch (err) {
      console.error("Error in groupinfo command:", err);
      const content = {
        text: "Failed to get group info!",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
