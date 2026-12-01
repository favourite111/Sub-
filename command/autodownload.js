// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const axios = require("axios");
const { File } = require("megajs");
const os = require("os");
const { dataFile } = require("../utils/paths.js");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
const dataFileResult = dataFile("autodownload.json");
const options = {
  groups: false,
  private: false,
};
async function loadData() {
  try {
    if (useDatabase) {
      const options2 = {
        ...options,
      };
      return (await lightweightStore.getSetting("global", "autodownload")) || options2;
    }
    const options2 = {
      ...options,
    };
    if (!fs.existsSync(dataFileResult)) {
      return options2;
    }
    return JSON.parse(fs.readFileSync(dataFileResult, "utf-8"));
  } catch {
    const options2 = {
      ...options,
    };
    return options2;
  }
}
async function ensureDataFile(data) {
  try {
    if (useDatabase) {
      await lightweightStore.saveSetting("global", "autodownload", data);
    } else {
      const dirnameResult = path.dirname(dataFileResult);
      if (!fs.existsSync(dirnameResult)) {
        fs.mkdirSync(dirnameResult, {
          recursive: true,
        });
      }
      fs.writeFileSync(dataFileResult, JSON.stringify(data, null, 2));
    }
  } catch (err) {
    console.error("[AUTODL] Config save error:", err.message);
  }
}
const options2 = {
  youtube: {
    pattern: /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w\-_]{11})/i,
    api: "https://jawad-tech.vercel.app/download/ytdl",
    method: "youtube",
  },
  facebook: {
    pattern: /(?:https?:\/\/)?(?:www\.)?(facebook\.com|fb\.watch)\/[^\s]+/i,
    api: "https://jawad-tech.vercel.app/downloader",
    method: "facebook",
  },
  instagram: {
    pattern: /(?:https?:\/\/)?(?:www\.)?(instagram\.com|instagr\.am)\/[^\s]+/i,
    api: "https://jawad-tech.vercel.app/igdl",
    method: "instagram",
  },
  tiktok: {
    pattern:
      /(?:https?:\/\/)?(?:www\.)?(?:tiktok\.com|vt\.tiktok\.com|vm\.tiktok\.com|m\.tiktok\.com)\/[^\s]+/i,
    api: "https://delirius-apiofc.vercel.app/download/tiktok",
    method: "tiktok",
  },
  pinterest: {
    pattern: /(?:https?:\/\/)?(?:www\.)?(pinterest\.com|pin\.it)\/[^\s]+/i,
    api: "https://jawad-tech.vercel.app/download/pinterest",
    method: "pinterest",
  },
  mediafire: {
    pattern: /https?:\/\/(?:www\.)?mediafire\.com\/(file|folder)\/[^\s]+/i,
    api: "https://api.deline.web.id/downloader/mediafire",
    method: "mediafire",
  },
  catbox: {
    pattern: /https?:\/\/files\.catbox\.moe\/[^\s]+/i,
    method: "catbox",
  },
  mega: {
    pattern: /https?:\/\/mega\.nz\/(file|folder)\/[^\s]+/i,
    method: "mega",
  },
};
async function sendHelper(sock, chatId, arg2, caption, quoted) {
  const fromURLResult = File.fromURL(arg2);
  await fromURLResult.loadAttributes();
  const promise = await new Promise((resolve, reject) =>
    fromURLResult.download((arg3, pathPart) => (arg3 ? reject(arg3) : resolve(pathPart))),
  );
  const lower = path.extname(fromURLResult.name || "").toLowerCase();
  const dirPath = path.join(os.tmpdir(), fromURLResult.name || "mega_download.bin");
  fs.writeFileSync(dirPath, promise);
  const fileContents = fs.readFileSync(dirPath);
  try {
    if ([".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"].includes(lower)) {
      const options3 = {
        image: fileContents,
        caption,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
    } else if ([".mp4", ".avi", ".mov", ".mkv", ".webm"].includes(lower)) {
      const options3 = {
        video: fileContents,
        caption,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
    } else if ([".mp3", ".wav", ".ogg", ".m4a"].includes(lower)) {
      const options3 = {
        audio: fileContents,
        mimetype: "audio/mpeg",
        ptt: false,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
    } else {
      const options3 = {
        document: fileContents,
        fileName: fromURLResult.name,
        mimetype: "application/octet-stream",
        caption,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
    }
  } finally {
    fs.unlinkSync(dirPath);
  }
}
async function sendHelper2(sock, chatId, senderId, caption, quoted) {
  const text = senderId.split("/").pop().split("?")[0] || "Downloaded_File";
  const options3 = {
    url: senderId,
  };
  const options4 = {
    document: options3,
    fileName: text,
    mimetype: "application/octet-stream",
    caption,
  };
  const sendOptions = {
    quoted,
  };
  await sock.sendMessage(chatId, options4, sendOptions);
}
async function sendHelper3(sock, chatId, arg2, arg3, caption, quoted) {
  const api = options2[arg3];
  const value = api.api + "?url=" + encodeURIComponent(arg2);
  const cached = await axios.get(value, {
    timeout: 30000,
  });
  if (arg3 === "tiktok") {
    if (!cached.data?.status || !cached.data?.data) {
      throw new Error("TikTok API error");
    }
    const media = cached.data.data?.meta?.media;
    if (!media?.length) {
      throw new Error("No TikTok media found");
    }
    let org = media[0].hd || media[0].wm || media[0].org;
    if (!org) {
      throw new Error("No TikTok video URL");
    }
    if (org.startsWith("//")) {
      org = "https:" + org;
    }
    const options3 = {
      url: org,
    };
    const options4 = {
      video: options3,
      caption,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, options4, sendOptions);
    return;
  }
  if (arg3 === "mediafire") {
    if (!cached.data?.result?.downloadUrl) {
      throw new Error("MediaFire: no download URL");
    }
    const { downloadUrl, fileName } = cached.data.result;
    const fromResult = Buffer.from(
      (
        await axios.get(downloadUrl, {
          responseType: "arraybuffer",
        })
      ).data,
    );
    const options3 = {
      document: fromResult,
      fileName,
      mimetype: "application/octet-stream",
      caption,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, options3, sendOptions);
    return;
  }
  if (arg3 === "instagram") {
    if (!cached.data?.result?.length) {
      throw new Error("Instagram: no media");
    }
    for (const value2 of cached.data.result) {
      const value3 = value2.contentType?.includes("video") || value2.format === "mp4";
      const options3 = {
        url: value2.url,
      };
      const options4 = {
        video: options3,
        caption,
      };
      const options5 = {
        url: value2.url,
      };
      const options6 = {
        image: options5,
        caption,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, value3 ? options4 : options6, sendOptions);
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    return;
  }
  if (!cached.data?.status) {
    throw new Error(arg3 + " API error");
  }
  const data = cached.data;
  if (arg3 === "youtube") {
    if (!data.result?.mp4) {
      throw new Error("YouTube: no mp4 URL");
    }
    const options3 = {
      url: data.result.mp4,
    };
    const options4 = {
      video: options3,
      caption,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, options4, sendOptions);
  } else if (arg3 === "facebook") {
    const items = data.result || [];
    const found =
      items.find((item) => item.quality === "HD") || items.find((item) => item.quality === "SD");
    if (!found?.url) {
      throw new Error("Facebook: no video URL");
    }
    const options3 = {
      url: found.url,
    };
    const options4 = {
      video: options3,
      caption,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, options4, sendOptions);
  } else if (arg3 === "pinterest") {
    if (!data.result?.url) {
      throw new Error("Pinterest: no URL");
    }
    const value2 = data.result.type === "video";
    const options3 = {
      url: data.result.url,
    };
    const options4 = {
      video: options3,
      caption,
    };
    const options5 = {
      url: data.result.url,
    };
    const options6 = {
      image: options5,
      caption,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, value2 ? options4 : options6, sendOptions);
  }
}
async function handleAutoDownload(sock, msg, chatId, match, arg2) {
  try {
    if (!match) {
      return;
    }
    const value = await loadData();
    const value2 = arg2 ? value.groups : value.private;
    if (!value2) {
      return;
    }
    let value3 = null;
    let value4 = null;
    for (const [item, item2] of Object.entries(options2)) {
      const matchResult = match.match(item2.pattern);
      if (matchResult) {
        value3 = item;
        value4 = matchResult[0];
        break;
      }
    }
    if (!value3 || !value4) {
      return;
    }
    const text = "*⬇️ Auto Downloaded by SUBZERO MD*";
    const content = {
      text: "⏳",
      key: msg.key,
    };
    const options3 = {
      react: content,
    };
    await sock.sendMessage(chatId, options3);
    try {
      const method = options2[value3].method;
      if (method === "mega") {
        await sendHelper(sock, chatId, value4, text, msg);
      } else if (method === "catbox") {
        await sendHelper2(sock, chatId, value4, text, msg);
      } else {
        await sendHelper3(sock, chatId, value4, value3, text, msg);
      }
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options4 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options4);
    } catch (err) {
      console.error("[AUTODL] Download error (" + value3 + "):", err.message);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options4 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options4);
    }
  } catch (err) {
    console.error("[AUTODL] handleAutoDownload error:", err.message);
  }
}
module.exports = {
  command: "autodl",
  aliases: ["autodownload", "autosave"],
  category: "owner",
  description: "Toggle auto-download of social media links",
  usage: ".autodl [groups|private|status|on|off]",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const value = await loadData();
    const option = args[0]?.toLowerCase();
    const callback = () =>
      "*📥 Auto-Download Settings*\n\n" +
      ("> *Groups:* " + (value.groups ? "✅ ON" : "❌ OFF") + "\n") +
      ("> *Private:* " + (value.private ? "✅ ON" : "❌ OFF") + "\n\n") +
      "*Supported platforms:*\nYouTube • Facebook • Instagram • TikTok\nPinterest • MediaFire • Catbox • Mega.nz\n\n*Usage:*\n• `.autodl groups on` — Enable in groups\n• `.autodl groups off` — Disable in groups\n• `.autodl private on` — Enable in private chats\n• `.autodl private off` — Disable in private chats\n• `.autodl on` — Enable everywhere\n• `.autodl off` — Disable everywhere\n• `.autodl status` — Show current settings";
    if (!option || option === "status") {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: callback(),
        },
        sendOptions,
      );
    }
    if (option === "on") {
      value.groups = true;
      value.private = true;
      await ensureDataFile(value);
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "✅ *Auto-download enabled everywhere.*\n\nI'll automatically download links from groups and private chats.",
        },
        sendOptions,
      );
    }
    if (option === "off") {
      value.groups = false;
      value.private = false;
      await ensureDataFile(value);
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ *Auto-download disabled everywhere.*",
        },
        sendOptions,
      );
    }
    if (option === "groups") {
      const value3 = args[1]?.toLowerCase();
      if (value3 === "on") {
        value.groups = true;
        await ensureDataFile(value);
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "✅ *Auto-download enabled in groups.*",
          },
          sendOptions,
        );
      }
      if (value3 === "off") {
        value.groups = false;
        await ensureDataFile(value);
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *Auto-download disabled in groups.*",
          },
          sendOptions,
        );
      }
    }
    if (option === "private") {
      const value3 = args[1]?.toLowerCase();
      if (value3 === "on") {
        value.private = true;
        await ensureDataFile(value);
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "✅ *Auto-download enabled in private chats.*",
          },
          sendOptions,
        );
      }
      if (value3 === "off") {
        value.private = false;
        await ensureDataFile(value);
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *Auto-download disabled in private chats.*",
          },
          sendOptions,
        );
      }
    }
    const sendOptions = {
      quoted: msg,
    };
    return sock.sendMessage(
      chatId,
      {
        text: callback(),
      },
      sendOptions,
    );
  },
};
module.exports.handleAutoDownload = handleAutoDownload;
