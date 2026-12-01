// Powered by Mr Frank
const tictactoe = require("../utils/tictactoe.js");
const options = {};
async function handleTicTacToeMove(sock, chatId, senderId, number) {
  try {
    const found = Object.values(options).find(
      (item) =>
        item.id.startsWith("tictactoe") &&
        [item.game.playerX, item.game.playerO].includes(senderId) &&
        item.state === "PLAYING",
    );
    if (!found) {
      return;
    }
    const test = /^(surrender|give up)$/i.test(number);
    if (!test && !/^[1-9]$/.test(number)) {
      return;
    }
    if (senderId !== found.game.currentTurn && !test) {
      await sock.sendMessage(chatId, {
        text: "❌ Not your turn!",
      });
      return;
    }
    const value = test
      ? true
      : found.game.turn(senderId === found.game.playerO, parseInt(number, 10) - 1);
    if (!value) {
      await sock.sendMessage(chatId, {
        text: "❌ Invalid move! That position is already taken.",
      });
      return;
    }
    let winner = found.game.winner;
    const value2 = found.game.turns === 9;
    const options2 = {
      X: "❎",
      O: "⭕",
      1: "1️⃣",
      2: "2️⃣",
      3: "3️⃣",
      4: "4️⃣",
      5: "5️⃣",
      6: "6️⃣",
      7: "7️⃣",
      8: "8️⃣",
      9: "9️⃣",
    };
    const mapped = found.game.render().map((item) => options2[item] || item);
    if (test) {
      winner = senderId === found.game.playerX ? found.game.playerO : found.game.playerX;
      await sock.sendMessage(chatId, {
        text:
          "🏳️ @" +
          senderId.split("@")[0] +
          " has surrendered! @" +
          winner.split("@")[0] +
          " wins the game!",
        mentions: [senderId, winner],
      });
      delete options[found.id];
      return;
    }
    let value3;
    if (winner) {
      value3 = "🎉 @" + winner.split("@")[0] + " wins the game!";
    } else if (value2) {
      value3 = "🤝 Game ended in a draw!";
    } else {
      value3 =
        "🎲 Turn: @" +
        found.game.currentTurn.split("@")[0] +
        " (" +
        (senderId === found.game.playerX ? "❎" : "⭕") +
        ")";
    }
    const text =
      "\n🎮 *TicTacToe Game*\n\n" +
      value3 +
      "\n\n" +
      mapped.slice(0, 3).join("") +
      "\n" +
      mapped.slice(3, 6).join("") +
      "\n" +
      mapped.slice(6).join("") +
      "\n\n▢ Player ❎: @" +
      found.game.playerX.split("@")[0] +
      "\n▢ Player ⭕: @" +
      found.game.playerO.split("@")[0] +
      "\n\n" +
      (!winner && !value2
        ? "• Type a number (1-9) to make your move\n• Type *surrender* to give up"
        : "") +
      "\n";
    const items = [
      found.game.playerX,
      found.game.playerO,
      ...(winner ? [winner] : [found.game.currentTurn]),
    ];
    const content = {
      text,
      mentions: items,
    };
    await sock.sendMessage(found.x, content);
    if (found.x !== found.o) {
      const content2 = {
        text,
        mentions: items,
      };
      await sock.sendMessage(found.o, content2);
    }
    if (winner || value2) {
      delete options[found.id];
    }
  } catch (err) {
    console.error("Error in tictactoe move:", err);
  }
}
module.exports = {
  command: "tictactoe",
  aliases: ["ttt", "xo"],
  category: "games",
  description: "Play TicTacToe game with another user",
  usage: ".tictactoe [room name]",
  groupOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = extra.senderId || msg.key.participant || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    try {
      if (
        Object.values(options).find(
          (item) =>
            item.id.startsWith("tictactoe") &&
            [item.game.playerX, item.game.playerO].includes(remoteJid),
        )
      ) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "*You are already in a game*\n\nType *surrender* to quit the current game first.",
          },
          sendOptions,
        );
        return;
      }
      let found = Object.values(options).find(
        (item) => item.state === "WAITING" && (trimmed ? item.name === trimmed : true),
      );
      if (found) {
        found.o = chatId;
        found.game.playerO = remoteJid;
        found.state = "PLAYING";
        const options2 = {
          X: "❎",
          O: "⭕",
          1: "1️⃣",
          2: "2️⃣",
          3: "3️⃣",
          4: "4️⃣",
          5: "5️⃣",
          6: "6️⃣",
          7: "7️⃣",
          8: "8️⃣",
          9: "9️⃣",
        };
        const mapped = found.game.render().map((item) => options2[item] || item);
        const number =
          "\n🎮 *TicTacToe Game Started!*\n\nWaiting for @" +
          found.game.currentTurn.split("@")[0] +
          " to play...\n\n" +
          mapped.slice(0, 3).join("") +
          "\n" +
          mapped.slice(3, 6).join("") +
          "\n" +
          mapped.slice(6).join("") +
          "\n\n▢ *Room ID:* " +
          found.id +
          "\n▢ *Rules:*\n• Make 3 rows of symbols vertically, horizontally or diagonally to win\n• Type a number (1-9) to place your symbol\n• Type *surrender* to give up\n";
        const content = {
          number,
          mentions: [found.game.currentTurn, found.game.playerX, found.game.playerO],
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      } else {
        found = {
          id: "tictactoe-" + +new Date(),
          x: chatId,
          o: "",
          game: new tictactoe(remoteJid, "o"),
          state: "WAITING",
        };
        if (trimmed) {
          found.name = trimmed;
        }
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "*Waiting for opponent*\n\nType `.tictactoe " +
              (trimmed || "") +
              "` to join this game!\n\nPlayer ❎: @" +
              remoteJid.split("@")[0],
            mentions: [remoteJid],
          },
          sendOptions,
        );
        options[found.id] = found;
      }
    } catch (err) {
      console.error("Error in tictactoe command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Error starting game*\n\nPlease try again later.",
        },
        sendOptions,
      );
    }
  },
  handleTicTacToeMove,
  games: options,
};
module.exports.handleTicTacToeMove = handleTicTacToeMove;
