// Powered by Mr Frank
const lightweightStore = require("./lightweight_store.js");
const fs = require("fs");
const { dataFile } = require("./paths.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!process.env.DATABASE_URL;
async function loadData(arg) {
  try {
    if (useDatabase) {
      const setting = await lightweightStore.getSetting(arg, "antibadword");
      return setting || {};
    } else {
      const dataFileResult = dataFile("userGroupData.json");
      if (!fs.existsSync(dataFileResult)) {
        return {};
      }
      const parsed = JSON.parse(fs.readFileSync(dataFileResult, "utf-8").toString());
      return parsed.antibadword?.[arg] || {};
    }
  } catch (err) {
    console.error("❌ Error loading antibadword config:", err.message);
    return {};
  }
}
async function setAntiBadword(data, arg2, arg3) {
  try {
    const options = {
      enabled: true,
      action: arg3,
      type: arg2,
    };
    await lightweightStore.saveSetting(data, "antibadword", options);
    return true;
  } catch (err) {
    console.error("Error setting antibadword:", err);
    return false;
  }
}
async function getAntiBadword(arg, arg2) {
  try {
    const setting = await lightweightStore.getSetting(arg, "antibadword");
    return setting || null;
  } catch (err) {
    console.error("Error getting antibadword:", err);
    return null;
  }
}
async function removeAntiBadword(data) {
  try {
    await lightweightStore.saveSetting(data, "antibadword", {
      enabled: false,
      action: null,
      type: null,
    });
    return true;
  } catch (err) {
    console.error("Error removing antibadword:", err);
    return false;
  }
}
async function incrementWarningCount(data, arg2) {
  try {
    const text = "antibadword_warnings";
    const setting = (await lightweightStore.getSetting(data, text)) || {};
    if (!setting[arg2]) {
      setting[arg2] = 0;
    }
    setting[arg2]++;
    await lightweightStore.saveSetting(data, text, setting);
    return setting[arg2];
  } catch (err) {
    console.error("Error incrementing warning count:", err);
    return 0;
  }
}
async function resetWarningCount(data, arg2) {
  try {
    const text = "antibadword_warnings";
    const setting = (await lightweightStore.getSetting(data, text)) || {};
    if (setting[arg2]) {
      delete setting[arg2];
      await lightweightStore.saveSetting(data, text, setting);
    }
    return true;
  } catch (err) {
    console.error("Error resetting warning count:", err);
    return false;
  }
}
async function handleAntiBadwordCommand(sock, chatId, quoted, senderId) {
  if (!senderId) {
    const content = {
      text:
        "*ANTIBADWORD SETUP*\n\n*.antibadword on*\nTurn on antibadword\n\n*.antibadword set <action>*\nSet action: delete/kick/warn\n\n*.antibadword off*\nDisables antibadword in this group\n\nStorage: " +
        (useDatabase ? "Database" : "File System"),
    };
    const sendOptions = {
      quoted,
    };
    return sock.sendMessage(chatId, content, sendOptions);
  }
  if (senderId === "on") {
    const getAntiBadwordResult = await getAntiBadword(chatId, "on");
    if (getAntiBadwordResult?.enabled) {
      return sock.sendMessage(chatId, {
        text: "*AntiBadword is already enabled for this group*",
      });
    }
    await setAntiBadword(chatId, "on", "delete");
    const sendOptions = {
      quoted,
    };
    return sock.sendMessage(
      chatId,
      {
        text: "*AntiBadword has been enabled. Use .antibadword set <action> to customize action*",
      },
      sendOptions,
    );
  }
  if (senderId === "off") {
    const getAntiBadwordResult = await getAntiBadword(chatId, "on");
    if (!getAntiBadwordResult?.enabled) {
      const sendOptions = {
        quoted,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "*AntiBadword is already disabled for this group*",
        },
        sendOptions,
      );
    }
    await removeAntiBadword(chatId);
    const sendOptions = {
      quoted,
    };
    return sock.sendMessage(
      chatId,
      {
        text: "*AntiBadword has been disabled for this group*",
      },
      sendOptions,
    );
  }
  if (senderId.startsWith("set")) {
    const search = senderId.split(" ")[1];
    if (!search || !["delete", "kick", "warn"].includes(search)) {
      const sendOptions = {
        quoted,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "*Invalid action. Choose: delete, kick, or warn*",
        },
        sendOptions,
      );
    }
    await setAntiBadword(chatId, "on", search);
    const content = {
      text: "*AntiBadword action set to: " + search + "*",
    };
    const sendOptions = {
      quoted,
    };
    return sock.sendMessage(chatId, content, sendOptions);
  }
  const sendOptions = {
    quoted,
  };
  return sock.sendMessage(
    chatId,
    {
      text: "*Invalid command. Use .antibadword to see usage*",
    },
    sendOptions,
  );
}
async function handleBadwordDetection(sock, endsWith, msg, toLowerCase, senderId) {
  const enabled = await loadData(endsWith);
  if (!enabled.enabled) {
    return;
  }
  if (!endsWith.endsWith("@g.us")) {
    return;
  }
  if (msg.key.fromMe) {
    return;
  }
  const getAntiBadwordResult = await getAntiBadword(endsWith, "on");
  if (!getAntiBadwordResult?.enabled) {
    return;
  }
  const trimmed = toLowerCase
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const items = [
    "gandu",
    "madarchod",
    "bhosdike",
    "bsdk",
    "fucker",
    "bhosda",
    "lauda",
    "laude",
    "betichod",
    "chutiya",
    "maa ki chut",
    "behenchod",
    "behen ki chut",
    "tatto ke saudagar",
    "machar ki jhant",
    "jhant ka baal",
    "randi",
    "chuchi",
    "boobs",
    "boobies",
    "tits",
    "idiot",
    "nigga",
    "fuck",
    "dick",
    "bitch",
    "bastard",
    "asshole",
    "asu",
    "awyu",
    "teri ma ki chut",
    "teri maa ki",
    "lund",
    "lund ke baal",
    "mc",
    "lodu",
    "benchod",
    "shit",
    "damn",
    "hell",
    "piss",
    "crap",
    "bastard",
    "slut",
    "whore",
    "prick",
    "motherfucker",
    "cock",
    "cunt",
    "pussy",
    "twat",
    "wanker",
    "douchebag",
    "jackass",
    "moron",
    "retard",
    "scumbag",
    "skank",
    "slutty",
    "arse",
    "bugger",
    "sod off",
    "chut",
    "laude ka baal",
    "madar",
    "behen ke lode",
    "chodne",
    "sala kutta",
    "harami",
    "randi ki aulad",
    "gaand mara",
    "chodu",
    "lund le",
    "gandu saala",
    "kameena",
    "haramzada",
    "chamiya",
    "chodne wala",
    "chudai",
    "chutiye ke baap",
    "fck",
    "fckr",
    "fcker",
    "fuk",
    "fukk",
    "fcuk",
    "btch",
    "bch",
    "bsdk",
    "f*ck",
    "assclown",
    "a**hole",
    "f@ck",
    "b!tch",
    "d!ck",
    "n!gga",
    "f***er",
    "s***head",
    "a$$",
    "l0du",
    "lund69",
    "spic",
    "chink",
    "cracker",
    "towelhead",
    "gook",
    "kike",
    "paki",
    "honky",
    "wetback",
    "raghead",
    "jungle bunny",
    "sand nigger",
    "beaner",
    "blowjob",
    "handjob",
    "cum",
    "cumshot",
    "jizz",
    "deepthroat",
    "fap",
    "hentai",
    "MILF",
    "anal",
    "orgasm",
    "dildo",
    "vibrator",
    "gangbang",
    "threesome",
    "porn",
    "sex",
    "xxx",
    "fag",
    "faggot",
    "dyke",
    "tranny",
    "homo",
    "sissy",
    "fairy",
    "lesbo",
    "weed",
    "pot",
    "coke",
    "heroin",
    "meth",
    "crack",
    "dope",
    "bong",
    "kush",
    "hash",
    "trip",
    "rolling",
  ];
  const parts = trimmed.split(" ");
  let flag2 = false;
  for (const length of parts) {
    if (length.length < 2) {
      continue;
    }
    if (items.includes(length)) {
      flag2 = true;
      break;
    }
    for (const includes of items) {
      if (includes.includes(" ")) {
        if (trimmed.includes(includes)) {
          flag2 = true;
          break;
        }
      }
    }
    if (flag2) {
      break;
    }
  }
  if (!flag2) {
    return;
  }
  const groupMetadataResult = await sock.groupMetadata(endsWith);
  const botJid = sock.user.id.split(":")[0] + "@s.whatsapp.net";
  const found = groupMetadataResult.participants.find((item) => item.id === botJid);
  if (!found?.admin) {
    return;
  }
  const found2 = groupMetadataResult.participants.find((item) => item.id === senderId);
  if (found2?.admin) {
    return;
  }
  try {
    const options = {
      delete: msg.key,
    };
    await sock.sendMessage(endsWith, options);
  } catch (err) {
    console.error("Error deleting message:", err);
    return;
  }
  switch (getAntiBadwordResult.action) {
    case "delete":
      await sock.sendMessage(endsWith, {
        text: "*@" + senderId.split("@")[0] + " bad words are not allowed here*",
        mentions: [senderId],
      });
      break;
    case "kick":
      try {
        await sock.groupParticipantsUpdate(endsWith, [senderId], "remove");
        await sock.sendMessage(endsWith, {
          text: "*@" + senderId.split("@")[0] + " has been kicked for using bad words*",
          mentions: [senderId],
        });
      } catch (err) {
        console.error("Error kicking user:", err);
      }
      break;
    case "warn": {
      const incrementWarningCountResult = await incrementWarningCount(endsWith, senderId);
      if (incrementWarningCountResult >= 3) {
        try {
          await sock.groupParticipantsUpdate(endsWith, [senderId], "remove");
          await resetWarningCount(endsWith, senderId);
          await sock.sendMessage(endsWith, {
            text: "*@" + senderId.split("@")[0] + " has been kicked after 3 warnings*",
            mentions: [senderId],
          });
        } catch (err) {
          console.error("Error kicking user after warnings:", err);
        }
      } else {
        await sock.sendMessage(endsWith, {
          text:
            "*@" +
            senderId.split("@")[0] +
            " warning " +
            incrementWarningCountResult +
            "/3 for using bad words*",
          mentions: [senderId],
        });
      }
      break;
    }
  }
}
module.exports.handleAntiBadwordCommand = handleAntiBadwordCommand;
module.exports.handleBadwordDetection = handleBadwordDetection;
module.exports.setAntiBadword = setAntiBadword;
module.exports.getAntiBadword = getAntiBadword;
module.exports.removeAntiBadword = removeAntiBadword;
module.exports.incrementWarningCount = incrementWarningCount;
module.exports.resetWarningCount = resetWarningCount;
