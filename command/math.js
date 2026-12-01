// Powered by Mr Frank
const options = {};
const options2 = {
  noob: [-3, 3, -3, 3, "+-", 15000],
  easy: [-10, 10, -10, 10, "*/+-", 20000],
  normal: [-40, 40, -20, 20, "*/+-", 40000],
  hard: [-100, 100, -70, 70, "*/+-", 60000],
  extreme: [-999999, 999999, -999999, 999999, "*/", 99999],
  impossible: [-99999999999, 99999999999, -99999999999, 999999999999, "*/", 30000],
  impossible2: [-999999999999999, 999999999999999, -999, 999, "/", 30000],
};
const options22 = options2;
const options3 = {
  "+": "+",
  "-": "-",
  "*": "×",
  "/": "÷",
};
module.exports = {
  command: "math",
  aliases: ["maths", "ganit"],
  category: "games",
  description: "Solve math problems",
  usage: ".math",
  initialized: false,
  async handler(sock, quoted, args, extra) {
    const { chatId } = extra;
    if (options[chatId]) {
      return sock.sendMessage(
        chatId,
        {
          text: "⚠️ Solve the current problem first!",
        },
        {
          quoted: options[chatId].msg,
        },
      );
    }
    const option = args[0]?.toLowerCase();
    if (!option || !(option in options22)) {
      const sendOptions = {
        quoted,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "🧮 *Available Difficulties:*\n\n" +
            Object.keys(options22).join(" | ") +
            "\n\n_Example: .math normal_",
        },
        sendOptions,
      );
    }
    const value2 = fn(option);
    const text =
      "▢ HOW MUCH IS IT *" +
      value2.str +
      "*=\n\n_Time:_ " +
      (value2.time / 1000).toFixed(2) +
      " seconds";
    const content = {
      text,
    };
    const sendOptions = {
      quoted,
    };
    const sentMessage = await sock.sendMessage(chatId, content, sendOptions);
    options[chatId] = {
      msg: sentMessage,
      math: value2,
      attempts: 4,
      timeout: setTimeout(() => {
        if (options[chatId]) {
          const content2 = {
            text: "⏳ *Time is up!*\nThe answer was: *" + value2.result + "*",
          };
          sock.sendMessage(chatId, content2, {
            quoted: options[chatId].msg,
          });
          delete options[chatId];
        }
      }, value2.time),
    };
    if (!this.initialized) {
      this.initialized = true;
      sock.ev.on("messages.upsert", async (eventHandler) => {
        const quoted2 = eventHandler.messages[0];
        if (!quoted2.message || quoted2.key.fromMe) {
          return;
        }
        const remoteJid = quoted2.key.remoteJid;
        if (!options[remoteJid]) {
          return;
        }
        const trimmed = (
          quoted2.message.conversation ||
          quoted2.message.extendedTextMessage?.text ||
          ""
        ).trim();
        if (!/^-?[0-9]+(\.[0-9]+)?$/.test(trimmed)) {
          return;
        }
        const quotedMessage = quoted2.message.extendedTextMessage?.contextInfo?.quotedMessage;
        const text2 = quotedMessage?.conversation || quotedMessage?.extendedTextMessage?.text || "";
        if (!/^▢ HOW MUCH IS IT/i.test(text2)) {
          return;
        }
        const value3 = options[remoteJid];
        if (trimmed === value3.math.result) {
          clearTimeout(value3.timeout);
          delete options[remoteJid];
          const sendOptions2 = {
            quoted: quoted2,
          };
          await sock.sendMessage(
            remoteJid,
            {
              text: "✅ *Correct answer!*\n\nYou won the game.",
            },
            sendOptions2,
          );
        } else {
          value3.attempts--;
          if (value3.attempts <= 0) {
            clearTimeout(value3.timeout);
            delete options[remoteJid];
            const content2 = {
              text: "❌ *Game Over!*\n\nThe correct answer was: *" + value3.math.result + "*",
            };
            const sendOptions2 = {
              quoted: quoted2,
            };
            await sock.sendMessage(remoteJid, content2, sendOptions2);
          } else {
            const content2 = {
              text: "❎ *Wrong answer!*\n\nYou have " + value3.attempts + " attempts left.",
            };
            const sendOptions2 = {
              quoted: quoted2,
            };
            await sock.sendMessage(remoteJid, content2, sendOptions2);
          }
        }
      });
    }
  },
};
function fn(arg) {
  const [item, item2, item3, item4, item5, item6] = options22[arg];
  let value = mathHelper(item, item2);
  const value2 = mathHelper(item3, item4);
  const replace = mathHelper2([...item5]);
  const value3 =
    value + " " + replace.replace("/", "*") + " " + (value2 < 0 ? "(" + value2 + ")" : value2);
  let evalResult = eval(value3);
  if (replace === "/") {
    [value, evalResult] = [evalResult, value];
  }
  const options4 = {
    str: value + " " + options3[replace] + " " + value2,
    mode: arg,
    time: item6,
    result: evalResult,
  };
  return options4;
}
function mathHelper(arg, arg2) {
  if (arg > arg2) {
    [arg, arg2] = [arg2, arg];
  }
  return Math.floor(Math.random() * (Math.floor(arg2) - Math.ceil(arg) + 1) + Math.ceil(arg));
}
function mathHelper2(length) {
  return length[Math.floor(Math.random() * length.length)];
}
