// Powered by Mr Frank
const simple_git = require("simple-git");
module.exports = {
  command: "gitinfo",
  aliases: ["infogit"],
  category: "owner",
  description: "Show detailed git repository information",
  usage: ".gitinfo",
  ownerOnly: true,
  async handler(sock, key) {
    const remoteJid = key.key.remoteJid;
    const value = simple_git();
    try {
      const checkIsRepoResult = await value.checkIsRepo();
      if (!checkIsRepoResult) {
        return sock.sendMessage(remoteJid, {
          text: "❌ This project is not a git repository.",
        });
      }
      const statusResult = await value.status();
      const text = statusResult.current || "unknown";
      const value2 = statusResult.files.length > 0;
      const trimmed = (await value.revparse(["--short", "HEAD"])).trim();
      const ahead = statusResult.ahead;
      const behind = statusResult.behind;
      const length = statusResult.files.length;
      const getRemotesResult = await value.getRemotes(true);
      const value3 = getRemotesResult.length
        ? getRemotesResult.map((item) => "• " + item.name + ": " + item.refs.fetch).join("\n")
        : "None";
      const value4 = value2 ? "⚠️ Warning: Working tree has uncommitted changes!" : "";
      const value5 =
        "📦 *Git Repository Info*\n\n" +
        ("🌿 Branch: " + text + "\n") +
        ("🔖 Commit: " + trimmed + "\n") +
        ("🧼 Working tree: " + (value2 ? "Dirty" : "Clean") + "\n") +
        ("" + (value2 ? value4 + "\n\n" : "")) +
        ("📊 Ahead: " + ahead + ", Behind: " + behind + "\n") +
        ("📁 Modified/Untracked files: " + length + "\n\n") +
        ("🔗 Remotes:\n" + value3);
      const content = {
        text: value5,
      };
      await sock.sendMessage(remoteJid, content);
    } catch (err) {
      const content = {
        text: "❌ Git error: " + err.message,
      };
      await sock.sendMessage(remoteJid, content);
    }
  },
};
