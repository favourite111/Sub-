// Powered by Mr Frank
const axios = require("axios");
const form_data = require("form-data");
const { fromBuffer: fileTypeFromBuffer } = require("file-type");
const fs = require("fs");
const cheerio = require("cheerio");
function TelegraPh(filePath) {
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
}
async function UploadFileUgu(arg) {
  return new Promise(async (resolve, cb) => {
    const form_data2 = new form_data();
    form_data2.append("files[]", fs.createReadStream(arg));
    await axios({
      url: "https://uguu.se/upload.php",
      method: "POST",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.212 Safari/537.36",
        ...form_data2.getHeaders(),
      },
      data: form_data2,
    })
      .then((data) => {
        resolve(data.data.files[0]);
      })
      .catch((arg2) => cb(arg2));
  });
}
function webp2mp4File(arg) {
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
              message: "Created By MRHRTZ",
              result: text,
            });
          })
          .catch(reject);
      })
      .catch(reject);
  });
}
async function floNime(arg, ext2 = {}) {
  const { ext } = (await fileTypeFromBuffer(arg)) || ext2.ext;
  const form_data2 = new form_data();
  form_data2.append("file", arg, "tmp." + ext);
  const thenResult = await fetch("https://flonime.my.id/upload", {
    method: "POST",
    body: form_data2,
  }).then((json) => json.json());
  return thenResult;
}
module.exports.TelegraPh = TelegraPh;
module.exports.UploadFileUgu = UploadFileUgu;
module.exports.webp2mp4File = webp2mp4File;
module.exports.floNime = floNime;
