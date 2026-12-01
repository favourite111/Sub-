// Powered by Mr Frank
const axios = require("axios");
const cheerio = require("cheerio");
const form_data = require("form-data");
const fs = require("fs");
const { promises } = require("fs");
const child_process = require("child_process");
const { unlink } = promises;
const options = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/95.0.4638.69 Safari/537.36",
};
const sleep = (delay) => {
  return new Promise((resolve) => setTimeout(resolve, delay));
};
const fetchJson = async (arg, arg2 = {}) => {
  try {
    const axiosResult = await axios({
      method: "GET",
      url: arg,
      headers: options,
      ...arg2,
    });
    return axiosResult.data;
  } catch (err) {
    return err;
  }
};
const fetchBuffer = async (arg, arg2 = {}) => {
  try {
    const axiosResult = await axios({
      method: "GET",
      url: arg,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/78.0.3904.70 Safari/537.36",
        DNT: "1",
        "Upgrade-Insecure-Request": "1",
      },
      ...arg2,
      responseType: "arraybuffer",
    });
    return axiosResult.data;
  } catch (err) {
    return err;
  }
};
const webp2mp4File = (arg) => {
  return new Promise((resolve, reject) => {
    const form_data2 = new form_data();
    form_data2.append("new-image-url", "");
    form_data2.append("new-image", fs.createReadStream(arg));
    axios({
      method: "post",
      url: "https://s6.ezgif.com/webp-to-mp4",
      data: form_data2,
      headers: {
        "Content-Type": "multipart/form-data; boundary=" + form_data2._boundary,
      },
    })
      .then(({ data }) => {
        const form_data3 = new form_data();
        const loadResult = cheerio.load(data);
        const attrResult = loadResult('input[name="file"]').attr("value");
        form_data3.append("file", attrResult);
        form_data3.append("convert", "Convert WebP to MP4!");
        axios({
          method: "post",
          url: "https://ezgif.com/webp-to-mp4/" + attrResult,
          data: form_data3,
          headers: {
            "Content-Type": "multipart/form-data; boundary=" + form_data3._boundary,
          },
        })
          .then(({ data: data2 }) => {
            const loadResult2 = cheerio.load(data2);
            const text =
              "https:" + loadResult2("div#output > p.outfile > video > source").attr("src");
            resolve({
              status: true,
              message: "Created By Eternity",
              result: text,
            });
          })
          .catch(reject);
      })
      .catch(reject);
  });
};
const fetchUrl = async (arg, arg2 = {}) => {
  try {
    const axiosResult = await axios({
      method: "GET",
      url: arg,
      headers: options,
      ...arg2,
    });
    return axiosResult.data;
  } catch (err) {
    return err;
  }
};
const WAVersion = async () => {
  const fetchUrlResult = await fetchUrl(
    "https://web.whatsapp.com/check-update?version=1&platform=web",
  );
  const items = [fetchUrlResult.currentVersion.replace(/[.]/g, ", ")];
  return items;
};
const getRandom = (arg) => {
  return "" + Math.floor(Math.random() * 10000) + arg;
};
const isUrl = (match) => {
  return match.match(
    new RegExp(
      /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)/,
      "gi",
    ),
  );
};
const isNumber = (arg) => {
  const number = parseInt(String(arg), 10);
  return typeof number === "number" && !isNaN(number);
};
const TelegraPh = (filePath) => {
  return new Promise(async (resolve, cb) => {
    if (!fs.existsSync(filePath)) {
      return cb(new Error("File not Found"));
    }
    try {
      const form_data2 = new form_data();
      form_data2.append("file", fs.createReadStream(filePath));
      const axiosResult = await axios({
        url: "https://telegra.ph/upload",
        method: "POST",
        headers: {
          ...form_data2.getHeaders(),
        },
        data: form_data2,
      });
      return resolve("https://telegra.ph" + axiosResult.data[0].src);
    } catch (err) {
      return cb(new Error(String(err)));
    }
  });
};
const buffergif = async (buffer) => {
  const picked = Math.random().toString(36);
  const text2 = "./XeonMedia/trash/" + picked + ".gif";
  const text3 = "./XeonMedia/trash/" + picked + ".mp4";
  fs.writeFileSync(text2, buffer);
  child_process.exec(
    "ffmpeg -i " +
      text2 +
      ' -movflags faststart -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" ' +
      text3,
  );
  await sleep(4000);
  const fileContents = fs.readFileSync(text3);
  await Promise.all([unlink(text3).catch(() => {}), unlink(text2).catch(() => {})]);
  return fileContents;
};
module.exports.sleep = sleep;
module.exports.fetchJson = fetchJson;
module.exports.fetchBuffer = fetchBuffer;
module.exports.webp2mp4File = webp2mp4File;
module.exports.fetchUrl = fetchUrl;
module.exports.WAVersion = WAVersion;
module.exports.getRandom = getRandom;
module.exports.isUrl = isUrl;
module.exports.isNumber = isNumber;
module.exports.TelegraPh = TelegraPh;
module.exports.buffergif = buffergif;
