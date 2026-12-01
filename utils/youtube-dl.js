// Powered by Mr Frank
const axios = require("axios");
const crypto = require("crypto");
const text =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";
const text2 = "0de3cfc4c545358ecd0dd6abc7389bf16e289641d0cadc6e4bc6b2d28a7c3000";
const count = 1773048546801;
const options = {
  "User-Agent": text,
  Referer: "https://loader.to/",
};
const options2 = options;
async function timeHelper(arg, arg2 = 40) {
  for (let count2 = 0; count2 < arg2; count2++) {
    const requestOptions = {
      headers: options2,
    };
    const { data } = await axios.get("https://loader.to/ajax/progress.php?id=" + arg, requestOptions);
    if (data.download_url) {
      return data.download_url;
    }
    if (data.text === "Failed" || data.text === "Error") {
      throw new Error("MP3 conversion failed on remote server");
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  throw new Error("MP3 conversion timed out");
}
async function fn(arg) {
  const requestOptions = {
    headers: options2,
  };
  const [item, item2] = await Promise.all([
    axios.get("https://www.youtube.com/oembed", {
      params: {
        url: arg,
        format: "json",
      },
    }),
    axios.get(
      "https://loader.to/ajax/download.php?format=mp3&url=" + encodeURIComponent(arg),
      requestOptions,
    ),
  ]);
  if (!item2.data.success || !item2.data.id) {
    throw new Error("Failed to start MP3 conversion");
  }
  const value = await timeHelper(item2.data.id);
  const data = item.data;
  const options4 = {
    title: data.title || "",
    channel: data.author_name || "",
    duration: "",
    thumbnail: data.thumbnail_url || "",
    format: "mp3",
    downloadUrl: value,
    source: arg,
  };
  return options4;
}
async function listHelper() {
  const options3 = {
    "User-Agent": text,
  };
  const requestOptions = {
    headers: options3,
    timeout: 20000,
    validateStatus: () => true,
  };
  const cached = await axios.get("https://zeemo.to/", requestOptions);
  const items = cached.headers["set-cookie"] || [];
  const found = items.find((senderId) => senderId.startsWith("XSRF-TOKEN="));
  const value = found ? decodeURIComponent(found.split("=")[1].split(";")[0]) : null;
  return {
    cookieHeader: items.map((senderId) => senderId.split(";")[0]).join("; "),
    xsrf: value,
  };
}
async function mathHelper(arg) {
  const options3 = {
    "User-Agent": text,
    Referer: "https://zeemo.to/",
  };
  const requestOptions = {
    headers: options3,
    timeout: 8000,
  };
  const cached = await axios.get("https://zeemo.to/msec", requestOptions);
  const number = Math.floor(cached.data.msec * 1000);
  const elapsed = Date.now() - number;
  const value = Math.abs(elapsed) >= 60000 ? elapsed : 0;
  const elapsed2 = Date.now() - value;
  const digestResult = crypto
    .createHash("sha256")
    .update(arg + String(elapsed2) + text2)
    .digest("hex");
  return {
    sf_url: arg,
    ts: String(elapsed2),
    _ts: String(count),
    _tsc: String(value),
    _s: digestResult,
  };
}
async function fn2(arg) {
  if (!arg) {
    throw new Error("YouTube URL is required");
  }
  const [item, item2] = await Promise.all([listHelper(), mathHelper(arg)]);
  const { cookieHeader, xsrf } = item;
  const response = await axios.post(
    "https://zeemo.to/api/convert",
    new URLSearchParams(item2).toString(),
    {
      headers: {
        "User-Agent": text,
        "Content-Type": "application/x-www-form-urlencoded",
        "X-XSRF-TOKEN": xsrf || "",
        "X-Requested-With": "XMLHttpRequest",
        Referer: "https://zeemo.to/",
        Origin: "https://zeemo.to",
        Cookie: cookieHeader,
        Accept: "application/json",
      },
      timeout: 30000,
      validateStatus: () => true,
    },
  );
  const data = response.data;
  if (!data || !data.id) {
    throw new Error("Conversion failed");
  }
  return data;
}
async function fn3(arg) {
  try {
    const options3 = {
      "User-Agent": text,
      Referer: "https://zeemo.to/",
    };
    const requestOptions = {
      headers: options3,
      maxRedirects: 0,
      timeout: 10000,
      validateStatus: () => true,
    };
    const cached = await axios.get(arg, requestOptions);
    const location = cached.headers.location;
    if (!location) {
      return arg;
    }
    if (location.startsWith("http")) {
      return location;
    } else {
      return "https://du.sf-converter.com" + location;
    }
  } catch {
    return arg;
  }
}
function listHelper2(arg, arg2) {
  const replaced = String(arg2).replace("p", "");
  const found = arg.find(
    (item) => String(item.quality) === replaced && item.isConverterUI && item.type === "mp4",
  );
  if (found) {
    return found.url;
  }
  const found2 = arg.find(
    (item) => String(item.quality) === replaced && item.downloadable && item.isBundle,
  );
  if (found2) {
    return found2.url;
  }
  const number = parseInt(replaced, 10);
  const sortResult = arg
    .filter(
      (item) => item.isConverterUI && item.type === "mp4" && parseInt(item.quality, 10) <= number,
    )
    .sort((item, item2) => parseInt(item2.quality, 10) - parseInt(item.quality, 10));
  if (sortResult.length) {
    return sortResult[0].url;
  }
  const found3 = arg.find((item) => item.isConverterUI);
  if (found3) {
    return found3.url;
  }
  const found4 = arg.find((item) => item.downloadable && item.isBundle);
  if (found4) {
    return found4.url;
  } else {
    return null;
  }
}
async function zeemoMp4(arg, arg2 = "720") {
  const value = await fn2(arg);
  const value2 = Array.isArray(value.url) ? value.url : [];
  const includes = listHelper2(value2, arg2);
  if (!includes) {
    throw new Error("No video stream found for quality: " + arg2);
  }
  const value3 = includes.includes("du.sf-converter.com/convert") ? await fn3(includes) : includes;
  const items = [
    ...new Set(
      value2
        .filter(
          (item) =>
            item.type === "mp4" && (item.isConverterUI || (item.downloadable && item.isBundle)),
        )
        .map((item) => item.quality + "p"),
    ),
  ];
  return {
    title: value.meta?.title || "",
    duration: value.meta?.duration || "",
    thumbnail: value.thumb || "",
    quality: arg2 + "p",
    availableQualities: items,
    downloadUrl: value3,
    source: value.meta?.source || arg,
  };
}
async function zeemoMp3(arg) {
  if (!arg) {
    throw new Error("YouTube URL is required");
  }
  return fn(arg);
}
module.exports.zeemoMp4 = zeemoMp4;
module.exports.zeemoMp3 = zeemoMp3;
