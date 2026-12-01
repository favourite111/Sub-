// Powered by Mr Frank
module.exports = {
  command: "flip",
  aliases: ["mirror", "upside"],
  category: "tools",
  description: "Flip text upside down (supports Uppercase)",
  usage: ".flip <text> OR reply to a message",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    let text = args?.join(" ") || "";
    const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (quotedMessage) {
      text =
        quotedMessage.conversation ||
        quotedMessage.extendedTextMessage?.text ||
        quotedMessage.imageMessage?.caption ||
        text;
    }
    text = text.replace(/^\.\w+\s*/, "").trim();
    if (!text) {
      return await sock.sendMessage(chatId, {
        text: "*What should I flip?*",
      });
    }
    const options = {
      a: "ɐ",
      b: "q",
      c: "ɔ",
      d: "p",
      e: "ǝ",
      f: "ɟ",
      g: "ƃ",
      h: "ɥ",
      i: "ᴉ",
      j: "ɾ",
      k: "ʞ",
      l: "l",
      m: "ɯ",
      n: "u",
      o: "o",
      p: "d",
      q: "b",
      r: "ɹ",
      s: "s",
      t: "ʇ",
      u: "n",
      v: "ʌ",
      w: "ʍ",
      x: "x",
      y: "ʎ",
      z: "z",
      A: "∀",
      B: "ᗺ",
      C: "Ɔ",
      D: "p",
      E: "Ǝ",
      F: "Ⅎ",
      G: "פ",
      H: "H",
      I: "I",
      J: "ſ",
      K: "ʞ",
      L: "˥",
      M: "W",
      N: "N",
      O: "O",
      P: "Ԁ",
      Q: "Ό",
      R: "ᴚ",
      S: "S",
      T: "⊥",
      U: "∩",
      V: "Λ",
      W: "M",
      X: "X",
      Y: "⅄",
      Z: "Z",
      1: "Ɩ",
      2: "ᄅ",
      3: "Ɛ",
      4: "ㄣ",
      5: "ϛ",
      6: "9",
      7: "ㄥ",
      8: "8",
      9: "6",
      0: "0",
      ".": "˙",
      ",": "'",
      "'": ",",
      '"': "„",
      "!": "¡",
      "?": "¿",
      "(": ")",
      ")": "(",
      "[": "]",
      "]": "[",
      "{": "}",
      "}": "{",
      "<": ">",
      ">": "<",
      _: "‾",
      "&": "⅋",
    };
    const joined = text
      .split("")
      .map((item) => options[item] || item)
      .reverse()
      .join("");
    const content = {
      text: joined,
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, content, sendOptions);
  },
};
