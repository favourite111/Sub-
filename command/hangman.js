// Powered by Mr Frank
const items = [
  "javascript",
  "bot",
  "hangman",
  "whatsapp",
  "nodejs",
  "python",
  "programming",
  "developer",
  "computer",
  "algorithm",
];
const options = {};
function sendHelper(sock, chatId, search) {
  if (!options[chatId]) {
    sock.sendMessage(chatId, {
      text: "❌ *No game in progress*\n\nStart a new game with `.hangman`",
    });
    return;
  }
  const wrongGuesses = options[chatId];
  const { word, guessedLetters, maskedWord, maxWrongGuesses } = wrongGuesses;
  if (guessedLetters.includes(search)) {
    const content = {
      text: '⚠️ *You already guessed "' + search + '"*\n\nTry another letter.',
    };
    sock.sendMessage(chatId, content);
    return;
  }
  guessedLetters.push(search);
  if (word.includes(search)) {
    for (let count = 0; count < word.length; count++) {
      if (word[count] === search) {
        maskedWord[count] = search;
      }
    }
    sock.sendMessage(chatId, {
      text: "✅ *Good guess!*\n\n" + maskedWord.join(" "),
    });
    if (!maskedWord.includes("_")) {
      const content = {
        text: "🎉 *Congratulations!*\n\nYou guessed the word: *" + word + "*",
      };
      sock.sendMessage(chatId, content);
      delete options[chatId];
    }
  } else {
    wrongGuesses.wrongGuesses += 1;
    sock.sendMessage(chatId, {
      text:
        "❌ *Wrong guess!*\n\nYou have *" +
        (maxWrongGuesses - wrongGuesses.wrongGuesses) +
        "* tries left.\n\n" +
        maskedWord.join(" "),
    });
    if (wrongGuesses.wrongGuesses >= maxWrongGuesses) {
      const content = {
        text: "💀 *Game over!*\n\nThe word was: *" + word + "*",
      };
      sock.sendMessage(chatId, content);
      delete options[chatId];
    }
  }
}
module.exports = {
  command: "hangman",
  aliases: ["hang", "hm"],
  category: "games",
  description: "Play hangman word guessing game",
  usage: ".hangman to start, then .guess <letter>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const picked = items[Math.floor(Math.random() * items.length)];
    const trimmed = "_ ".repeat(picked.length).trim();
    options[chatId] = {
      word: picked,
      maskedWord: trimmed.split(" "),
      guessedLetters: [],
      wrongGuesses: 0,
      maxWrongGuesses: 6,
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(
      chatId,
      {
        text:
          "🎮 *HANGMAN GAME STARTED!*\n\n" +
          ("The word is: " + trimmed + "\n\n") +
          "*How to play:*\n• Use `.guess <letter>` to guess\n• You have 6 wrong guesses allowed\n• Guess the word before running out of tries!\n\nGood luck! 🍀",
      },
      sendOptions,
    );
  },
  guessLetter: sendHelper,
};
