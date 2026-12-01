// Powered by Mr Frank
const { exec } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const promisifyResult = promisify(exec);
module.exports = {
  command: "sudoku",
  aliases: ["sudokugen", "sudokusolve", "sdk"],
  category: "utility",
  description: "Generate Sudoku puzzles or solve them",
  usage: ".sudoku generate [easy|medium|hard]\n.sudoku solve <81 digits, 0 for empty>",
  async handler(sock, quoted, length, arg) {
    const { chatId, channelInfo } = arg;
    const joinedPath = path.join(process.cwd(), "utils", "sudoku.py");
    if (!length.length || length[0] === "help") {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "🧩 *Sudoku*\n\n*Generate a puzzle:*\n`.sudoku generate easy`\n`.sudoku generate medium`\n`.sudoku generate hard`\n\n*Solve a puzzle:*\n`.sudoku solve 530070000600195000098000060800060003400803001700020006060000280000419005000080079`\n\nℹ️ For solve: send 81 digits, use 0 for empty cells",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    const lower = length[0].toLowerCase();
    if (lower === "generate") {
      const lower2 = (length[1] || "medium").toLowerCase();
      if (!["easy", "medium", "hard"].includes(lower2)) {
        const content = {
          text: "❌ Invalid difficulty. Use: `easy`, `medium`, or `hard`",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      const content = {
        text: "🧩 Generating " + lower2 + " puzzle...",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      try {
        const { stdout } = await promisifyResult(
          'python3 "' + joinedPath + '" generate ' + lower2,
          {
            timeout: 30000,
          },
        );
        const parsed = JSON.parse(stdout.trim());
        if (parsed.error) {
          const content2 = {
            text: "❌ " + parsed.error,
            ...channelInfo,
          };
          const sendOptions2 = {
            quoted,
          };
          return await sock.sendMessage(chatId, content2, sendOptions2);
        }
        const options = {
          easy: "🟢",
          medium: "🟡",
          hard: "🔴",
        };
        const sendOptions2 = {
          quoted,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "🧩 *Sudoku — " +
              options[lower2] +
              " " +
              lower2.toUpperCase() +
              "*\n" +
              ("📊 *Clues:* " + parsed.clues + "/81\n\n") +
              ("*Puzzle:*\n```\n" + parsed.formatted_puzzle + "\n```\n\n") +
              ("*Puzzle code (to solve later):*\n`" + parsed.puzzle + "`\n\n") +
              ("_Use `.sudoku solve " + parsed.puzzle + "` to reveal solution_"),
            ...channelInfo,
          },
          sendOptions2,
        );
      } catch (err) {
        const content2 = {
          text: "❌ Failed to generate: " + err.message,
          ...channelInfo,
        };
        const sendOptions2 = {
          quoted,
        };
        await sock.sendMessage(chatId, content2, sendOptions2);
      }
    } else if (lower === "solve") {
      const length2 = length[1]?.trim();
      if (!length2) {
        const content = {
          text: "❌ Provide a puzzle code (81 digits, 0 = empty)\n\nExample:\n`.sudoku solve 530070000600195000...`",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      if (!/^[0-9]{81}$/.test(length2)) {
        const content = {
          text: "❌ Puzzle must be exactly 81 digits (0-9). Got " + length2.length + " characters.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      const content = {
        text: "🔍 Solving puzzle...",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      try {
        const { stdout } = await promisifyResult('python3 "' + joinedPath + '" solve ' + length2, {
          timeout: 30000,
        });
        const parsed = JSON.parse(stdout.trim());
        if (parsed.error) {
          const content2 = {
            text: "❌ " + parsed.error,
            ...channelInfo,
          };
          const sendOptions2 = {
            quoted,
          };
          return await sock.sendMessage(chatId, content2, sendOptions2);
        }
        const sendOptions2 = {
          quoted,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "🧩 *Sudoku Solved!*\n" +
              ("✅ *Filled:* " + parsed.filled + " empty cells\n\n") +
              ("*Puzzle:*\n```\n" + parsed.formatted_puzzle + "\n```\n\n") +
              ("*Solution:*\n```\n" + parsed.formatted_solution + "\n```"),
            ...channelInfo,
          },
          sendOptions2,
        );
      } catch (err) {
        const content2 = {
          text: "❌ Failed to solve: " + err.message,
          ...channelInfo,
        };
        const sendOptions2 = {
          quoted,
        };
        await sock.sendMessage(chatId, content2, sendOptions2);
      }
    } else {
      const content = {
        text: "❌ Unknown subcommand: *" + lower + "*\nUse `generate` or `solve`",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
