// Powered by Mr Frank
function mathHelper(replace) {
  const replaced = replace
    .replace(/\^/g, "**")
    .replace(/sqrt\(/g, "Math.sqrt(")
    .replace(/cbrt\(/g, "Math.cbrt(")
    .replace(/abs\(/g, "Math.abs(")
    .replace(/sin\(/g, "Math.sin(")
    .replace(/cos\(/g, "Math.cos(")
    .replace(/tan\(/g, "Math.tan(")
    .replace(/log\(/g, "Math.log10(")
    .replace(/ln\(/g, "Math.log(")
    .replace(/floor\(/g, "Math.floor(")
    .replace(/ceil\(/g, "Math.ceil(")
    .replace(/round\(/g, "Math.round(")
    .replace(/pow\(/g, "Math.pow(")
    .replace(/min\(/g, "Math.min(")
    .replace(/max\(/g, "Math.max(")
    .replace(/\bpi\b/gi, String(Math.PI))
    .replace(/\be\b/g, String(Math.E));
  const test = /[a-zA-Z_$](?!ath\.)(?![0-9])/;
  const value = /Math\.[a-z]+/g;
  const replaced2 = replaced.replace(value, "");
  if (test.test(replaced2)) {
    throw new Error("Invalid expression — only math operators and functions allowed");
  }
  if (!/^[\d\s+\-*/%.(),Math.a-zA-Z]+$/.test(replaced)) {
    throw new Error("Invalid characters in expression");
  }
  const toPrecision = Function('"use strict"; return (' + replaced + ")")();
  if (typeof toPrecision !== "number") {
    throw new Error("Result is not a number");
  }
  if (!isFinite(toPrecision)) {
    throw new Error("Result is Infinity or NaN");
  }
  if (Number.isInteger(toPrecision)) {
    return String(toPrecision);
  } else {
    return toPrecision.toPrecision(10).replace(/\.?0+$/, "");
  }
}
module.exports = {
  command: "calc",
  aliases: ["math", "calculate", "solve"],
  category: "utility",
  description: "Advanced calculator",
  usage: ".calc <expression>",
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "🧮 *CALCULATOR*\n\n*Usage:* `.calc <expression>`\n\n*Examples:*\n• `.calc 2 ** 10` → 1024\n• `.calc sqrt(144)` → 12\n• `.calc sin(pi / 2)` → 1\n• `.calc log(1000)` → 3\n• `.calc (3 + 4) * 2` → 14\n• `.calc pow(2, 8)` → 256\n\n*Functions:* sqrt, cbrt, abs, sin, cos, tan, log, ln, floor, ceil, round, pow, min, max\n*Constants:* pi, e",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    try {
      const value = mathHelper(trimmed);
      const content = {
        text: "🧮 *Calculator*\n\n📥 *Input:* `" + trimmed + "`\n📤 *Result:* `" + value + "`",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      const content = {
        text: "❌ *Error:* " + err.message,
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
