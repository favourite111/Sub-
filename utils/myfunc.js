// Powered by Mr Frank
const { proto, getContentType } = require("@whiskeysockets/baileys");
const axios = require("axios");
const moment_timezone = require("moment-timezone");
const { sizeFormatter } = require("human-readable");
const util = require("util");
const sharp = require("sharp");
const unixTimestampSeconds = (getTime2 = new Date()) =>
  Math.floor(getTime2.getTime() / 1000);
const generateMessageTag = (arg) => {
  let text = unixTimestampSeconds().toString();
  if (arg) {
    text += ".--" + arg;
  }
  return text;
};
const processTime = (arg, valueOf) =>
  moment_timezone.duration(valueOf.valueOf() - moment_timezone(arg * 1000).valueOf()).asSeconds();
const getRandom = (arg) => "" + Math.floor(Math.random() * 10000) + arg;
const options = {
  DNT: "1",
  "Upgrade-Insecure-Request": "1",
};
const getBuffer = async (arg, arg2 = {}) => {
  try {
    const axiosResult = await axios({
      method: "get",
      url: arg,
      headers: options,
      ...arg2,
      responseType: "arraybuffer",
    });
    return axiosResult.data;
  } catch (err) {
    return err;
  }
};
const getImg = async (arg, arg2 = {}) => {
  try {
    const requestOptions = {
      method: "get",
      url: arg,
      headers: options,
      ...arg2,
    };
    requestOptions.responseType = "arraybuffer";
    const axiosResult = await axios(requestOptions);
    return axiosResult.data;
  } catch (err) {
    return err;
  }
};
const fetchJson = async (arg, arg2 = {}) => {
  try {
    const axiosResult = await axios({
      method: "GET",
      url: arg,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/95.0.4638.69 Safari/537.36",
      },
      ...arg2,
    });
    return axiosResult.data;
  } catch (err) {
    return err;
  }
};
const runtime = (number) => {
  number = Number(number);
  const number2 = Math.floor(number / 86400);
  const number3 = Math.floor((number % 86400) / 3600);
  const number4 = Math.floor((number % 3600) / 60);
  const number5 = Math.floor(number % 60);
  const value = number2 > 0 ? number2 + (number2 === 1 ? " day, " : " days, ") : "";
  const value2 = number3 > 0 ? number3 + (number3 === 1 ? " hour, " : " hours, ") : "";
  const value3 = number4 > 0 ? number4 + (number4 === 1 ? " minute, " : " minutes, ") : "";
  const value4 = number5 > 0 ? number5 + (number5 === 1 ? " second" : " seconds") : "";
  return value + value2 + value3 + value4;
};
const clockString = (arg) => {
  const value = isNaN(arg) ? "--" : Math.floor(arg / 3600000);
  const value2 = isNaN(arg) ? "--" : Math.floor(arg / 60000) % 60;
  const value3 = isNaN(arg) ? "--" : Math.floor(arg / 1000) % 60;
  return [value, value2, value3].map((item) => item.toString().padStart(2, "0")).join(":");
};
const sleep = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
const isUrl = (match) =>
  match.match(
    new RegExp(
      /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&/=]*)/,
      "gi",
    ),
  );
const getTime = (arg, arg2) => {
  if (arg2) {
    return moment_timezone(arg2).locale("en").format(arg);
  }
  return moment_timezone.tz("Asia/Karachi").locale("en").format(arg);
};
const formatDate = (arg, arg2 = "en") => {
  const date = new Date(arg);
  return date.toLocaleDateString(arg2, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  });
};
const tanggal = (arg) => {
  const items = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const items2 = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const date = new Date(arg);
  const getDateResult = date.getDate();
  const getMonthResult = date.getMonth();
  const value = items2[date.getDay()];
  const getFullYearResult = date.getFullYear();
  const value2 = getFullYearResult < 1000 ? getFullYearResult + 1900 : getFullYearResult;
  return value + ", " + getDateResult + " - " + items[getMonthResult] + " - " + value2;
};
const jam = (arg, arg2 = {}) => {
  const text = arg2.format ?? "HH:mm";
  const value = arg2.timeZone
    ? moment_timezone(arg).tz(arg2.timeZone).format(text)
    : moment_timezone(arg).format(text);
  return value;
};
const options2 = {
  std: "JEDEC",
  decimalPlaces: 2,
  keepTrailingZeroes: false,
  render: (arg, arg2) => arg + " " + arg2 + "B",
};
const formatp = sizeFormatter(options2);
const json = (data) => JSON.stringify(data, null, 2);
const logic = (arg, length, length2) => {
  if (length.length !== length2.length) {
    throw new Error("Input and Output must have same length");
  }
  for (let count = 0; count < length.length; count++) {
    if (util.isDeepStrictEqual(arg, length[count])) {
      return length2[count];
    }
  }
  return null;
};
const generateProfilePicture = async (arg) => {
  const sharpResult = sharp(arg);
  const { width = 0, height = 0 } = await sharpResult.metadata();
  const minResult = Math.min(width, height);
  const options3 = {
    left: 0,
    top: 0,
    width: minResult,
    height: minResult,
  };
  const toBufferResult = await sharpResult.extract(options3).resize(720, 720).jpeg().toBuffer();
  const options4 = {
    img: toBufferResult,
    preview: toBufferResult,
  };
  return options4;
};
const reSize = async (arg, arg2, arg3) => sharp(arg).resize(arg2, arg3).jpeg().toBuffer();
const bytesToSize = (arg, arg2 = 2) => {
  if (arg === 0) {
    return "0 Bytes";
  }
  const count = 1024;
  const value = arg2 < 0 ? 0 : arg2;
  const items = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const number = Math.floor(Math.log(arg) / Math.log(count));
  return parseFloat((arg / Math.pow(count, number)).toFixed(value)) + " " + items[number];
};
const getSizeMedia = (arg) => {
  return new Promise((resolve, cb) => {
    if (typeof arg === "string" && /http/.test(arg)) {
      axios
        .get(arg)
        .then((headers) => {
          const number = parseInt(headers.headers["content-length"], 10);
          const bytesToSizeResult = bytesToSize(number, 3);
          if (!isNaN(number)) {
            resolve(bytesToSizeResult);
          } else {
            cb("Invalid content-length");
          }
        })
        .catch(cb);
    } else if (Buffer.isBuffer(arg)) {
      const byteLengthResult = Buffer.byteLength(arg);
      const bytesToSizeResult = bytesToSize(byteLengthResult, 3);
      if (!isNaN(byteLengthResult)) {
        resolve(bytesToSizeResult);
      } else {
        cb("Invalid buffer length");
      }
    } else {
      cb("Invalid input: must be a URL string or Buffer");
    }
  });
};
const parseMention = (matchAll = "") =>
  [...matchAll.matchAll(/@([0-9]{5,16}|0)/g)].map((item) => item[1] + "@s.whatsapp.net");
const getGroupAdmins = (arg) => {
  const items = [];
  for (const value of arg) {
    if (value.admin === "superadmin" || value.admin === "admin") {
      items.push(value.id);
    }
  }
  return items;
};
const smsg = (sock, msg, loadMessage) => {
  if (!msg) {
    return msg;
  }
  const WebMessageInfo = proto.WebMessageInfo;
  if (msg.key) {
    msg.id = msg.key.id;
    msg.isBaileys = msg.id.startsWith("BAE5") && msg.id.length === 16;
    msg.chat = msg.key.remoteJid;
    msg.fromMe = msg.key.fromMe;
    msg.isGroup = msg.chat.endsWith("@g.us");
    msg.sender = sock.decodeJid(
      (msg.fromMe && sock.user.id) || msg.participant || msg.key.participant || msg.chat || "",
    );
    if (msg.isGroup) {
      msg.participant = sock.decodeJid(msg.key.participant) || "";
    }
  }
  if (msg.message) {
    msg.mtype = getContentType(msg.message);
    msg.msg =
      msg.mtype === "viewOnceMessage"
        ? msg.message[msg.mtype].message[getContentType(msg.message[msg.mtype].message)]
        : msg.message[msg.mtype];
    msg.body =
      msg.message.conversation ||
      msg.msg?.caption ||
      msg.msg?.text ||
      (msg.mtype === "listResponseMessage" && msg.msg?.singleSelectReply?.selectedRowId) ||
      (msg.mtype === "buttonsResponseMessage" && msg.msg?.selectedButtonId) ||
      (msg.mtype === "viewOnceMessage" && msg.msg?.caption) ||
      msg.text;
    const value = (msg.quoted = msg.msg?.contextInfo ? msg.msg.contextInfo.quotedMessage : null);
    msg.mentionedJid = msg.msg?.contextInfo ? msg.msg.contextInfo.mentionedJid : [];
    if (msg.quoted) {
      let contentType = getContentType(value);
      msg.quoted = msg.quoted[contentType];
      if (["productMessage"].includes(contentType)) {
        contentType = getContentType(msg.quoted);
        msg.quoted = msg.quoted[contentType];
      }
      if (typeof msg.quoted === "string") {
        msg.quoted = {
          text: msg.quoted,
        };
      }
      msg.quoted.mtype = contentType;
      msg.quoted.id = msg.msg.contextInfo.stanzaId;
      msg.quoted.chat = msg.msg.contextInfo.remoteJid || msg.chat;
      msg.quoted.isBaileys = msg.quoted.id
        ? msg.quoted.id.startsWith("BAE5") && msg.quoted.id.length === 16
        : false;
      msg.quoted.sender = sock.decodeJid(msg.msg.contextInfo.participant);
      msg.quoted.fromMe = msg.quoted.sender === (sock.user && sock.user.id);
      msg.quoted.text =
        msg.quoted.text ||
        msg.quoted.caption ||
        msg.quoted.conversation ||
        msg.quoted.contentText ||
        msg.quoted.selectedDisplayText ||
        msg.quoted.title ||
        "";
      msg.quoted.mentionedJid = msg.msg.contextInfo ? msg.msg.contextInfo.mentionedJid : [];
      msg.getQuotedObj = msg.getQuotedMessage = async () => {
        if (!msg.quoted.id) {
          return false;
        }
        const loadMessageResult = await loadMessage.loadMessage(msg.chat, msg.quoted.id, sock);
        return smsg(sock, loadMessageResult, loadMessage);
      };
      const key = (msg.quoted.fakeObj = WebMessageInfo.fromObject({
        key: {
          remoteJid: msg.quoted.chat,
          fromMe: msg.quoted.fromMe,
          id: msg.quoted.id,
        },
        message: value,
        ...(msg.isGroup
          ? {
              participant: msg.quoted.sender,
            }
          : {}),
      }));
      const options3 = {
        delete: key.key,
      };
      msg.quoted.delete = () => sock.sendMessage(msg.quoted.chat, options3);
      msg.quoted.copyNForward = (arg, arg2 = false, arg3 = {}) =>
        sock.copyNForward(arg, key, arg2, arg3);
      msg.quoted.download = () => sock.downloadMediaMessage(msg.quoted);
    }
  }
  if (msg.msg?.url) {
    msg.download = () => sock.downloadMediaMessage(msg.msg);
  }
  msg.text =
    msg.msg?.text ||
    msg.msg?.caption ||
    msg.message?.conversation ||
    msg.msg?.contentText ||
    msg.msg?.selectedDisplayText ||
    msg.msg?.title ||
    "";
  msg.reply = (arg, arg2 = msg.chat, arg3 = {}) =>
    Buffer.isBuffer(arg)
      ? sock.sendMedia(arg2, arg, "file", "", msg, {
          ...arg3,
        })
      : sock.sendText(arg2, arg, msg, {
          ...arg3,
        });
  msg.copy = () => smsg(sock, WebMessageInfo.fromObject(WebMessageInfo.toObject(msg)), loadMessage);
  msg.copyNForward = (arg = msg.chat, arg2 = false, arg3 = {}) =>
    sock.copyNForward(arg, msg, arg2, arg3);
  return msg;
};
module.exports.unixTimestampSeconds = unixTimestampSeconds;
module.exports.generateMessageTag = generateMessageTag;
module.exports.processTime = processTime;
module.exports.getRandom = getRandom;
module.exports.getBuffer = getBuffer;
module.exports.getImg = getImg;
module.exports.fetchJson = fetchJson;
module.exports.runtime = runtime;
module.exports.clockString = clockString;
module.exports.sleep = sleep;
module.exports.isUrl = isUrl;
module.exports.getTime = getTime;
module.exports.formatDate = formatDate;
module.exports.tanggal = tanggal;
module.exports.jam = jam;
module.exports.formatp = formatp;
module.exports.json = json;
module.exports.logic = logic;
module.exports.generateProfilePicture = generateProfilePicture;
module.exports.reSize = reSize;
module.exports.bytesToSize = bytesToSize;
module.exports.getSizeMedia = getSizeMedia;
module.exports.parseMention = parseMention;
module.exports.getGroupAdmins = getGroupAdmins;
module.exports.smsg = smsg;
