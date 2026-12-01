// Powered by Mr Frank
const axios = require("axios");
const options = {};
module.exports = {
  command: "trivia",
  aliases: ["quiz"],
  category: "games",
  description: "Start a trivia game or answer the question",
  usage: ".trivia [answer]",
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    if (args.length === 0) {
      if (options[chatId]) {
        const content = {
          text: "A trivia game is already in progress!",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
      try {
        const cached = await axios.get("https://opentdb.com/api.php?amount=1&type=multiple");
        const value = cached.data.results[0];
        options[chatId] = {
          question: value.question,
          correctAnswer: value.correct_answer,
          options: [...value.incorrect_answers, value.correct_answer].sort(),
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "🎯 *Trivia Time!*\n\n*Question:* " +
              options[chatId].question +
              "\n\n*Options:*\n" +
              options[chatId].options.join("\n") +
              "\n\nUse .trivia <answer> to answer!",
            ...channelInfo,
          },
          sendOptions,
        );
      } catch (err) {
        const content = {
          text: "Error fetching trivia question. Try again later.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
    } else {
      if (!options[chatId]) {
        const content = {
          text: "No trivia game is in progress. Use .trivia to start one!",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
      const correctAnswer = options[chatId];
      const joined = args.join(" ");
      if (joined.toLowerCase() === correctAnswer.correctAnswer.toLowerCase()) {
        const content = {
          text: "✅ Correct! The answer is *" + correctAnswer.correctAnswer + "*",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      } else {
        const content = {
          text: "❌ Wrong! The correct answer was *" + correctAnswer.correctAnswer + "*",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
      delete options[chatId];
    }
  },
};
