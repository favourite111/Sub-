// Powered by Mr Frank
const lightweightStore = require("./lightweight_store.js");
const fs = require("fs");
const { dataFile } = require("./paths.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!process.env.DATABASE_URL;
async function fileHelper(arg) {
  try {
    if (flag) {
      const getSetting = await lightweightStore.getSetting(arg, "antibadword");
      return getSetting || {};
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
async function setAntiBadword(arg, arg2, arg3) {
  try {
    const options = {
      enabled: true,
      action: arg3,
      type: arg2,
    };
    await lightweightStore.saveSetting(arg, "antibadword", options);
    return true;
  } catch (err) {
    console.error("Error setting antibadword:", err);
    return false;
  }
}
async function getAntiBadword(arg, arg2) {
  try {
    const getSetting = await lightweightStore.getSetting(arg, "antibadword");
    return getSetting || null;
  } catch (err) {
    console.error("Error getting antibadword:", err);
    return null;
  }
}
async function removeAntiBadword(arg) {
  try {
    await lightweightStore.saveSetting(arg, "antibadword", {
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
async function incrementWarningCount(arg, arg2) {
  try {
    const text = "antibadword_warnings";
    const options = (await lightweightStore.getSetting(arg, text)) || {};
    if (!options[arg2]) {
      options[arg2] = 0;
    }
    options[arg2]++;
    await lightweightStore.saveSetting(arg, text, options);
    return options[arg2];
  } catch (err) {
    console.error("Error incrementing warning count:", err);
    return 0;
  }
}
async function resetWarningCount(arg, arg2) {
  try {
    const text = "antibadword_warnings";
    const options = (await lightweightStore.getSetting(arg, text)) || {};
    if (options[arg2]) {
      delete options[arg2];
      await lightweightStore.saveSetting(arg, text, options);
    }
    return true;
  } catch (err) {
    console.error("Error resetting warning count:", err);
    return false;
  }
}
async function handleAntiBadwordCommand(sock, arg, quoted, arg2) {
  if (!arg2) {
    const content = {
      text:
        "*ANTIBADWORD SETUP*\n\n*.antibadword on*\nTurn on antibadword\n\n*.antibadword set <action>*\nSet action: delete/kick/warn\n\n*.antibadword off*\nDisables antibadword in this group\n\nStorage: " +
        (flag ? "Database" : "File System"),
    };
    const sendOptions = {
      quoted,
    };
    return sock.sendMessage(arg, content, sendOptions);
  }
  if (arg2 === "on") {
    const getAntiBadwordResult = await getAntiBadword(arg, "on");
    if (getAntiBadwordResult?.enabled) {
      return sock.sendMessage(arg, {
        text: "*AntiBadword is already enabled for this group*",
      });
    }
    await setAntiBadword(arg, "on", "delete");
    const sendOptions = {
      quoted,
    };
    return sock.sendMessage(
      arg,
      {
        text: "*AntiBadword has been enabled. Use .antibadword set <action> to customize action*",
      },
      sendOptions,
    );
  }
  if (arg2 === "off") {
    const getAntiBadwordResult = await getAntiBadword(arg, "on");
    if (!getAntiBadwordResult?.enabled) {
      const sendOptions = {
        quoted,
      };
      return sock.sendMessage(
        arg,
        {
          text: "*AntiBadword is already disabled for this group*",
        },
        sendOptions,
      );
    }
    await removeAntiBadword(arg);
    const sendOptions = {
      quoted,
    };
    return sock.sendMessage(
      arg,
      {
        text: "*AntiBadword has been disabled for this group*",
      },
      sendOptions,
    );
  }
  if (arg2.startsWith("set")) {
    const search = arg2.split(" ")[1];
    if (!search || !["delete", "kick", "warn"].includes(search)) {
      const sendOptions = {
        quoted,
      };
      return sock.sendMessage(
        arg,
        {
          text: "*Invalid action. Choose: delete, kick, or warn*",
        },
        sendOptions,
      );
    }
    await setAntiBadword(arg, "on", search);
    const content = {
      text: "*AntiBadword action set to: " + search + "*",
    };
    const sendOptions = {
      quoted,
    };
    return sock.sendMessage(arg, content, sendOptions);
  }
  const sendOptions = {
    quoted,
  };
  return sock.sendMessage(
    arg,
    {
      text: "*Invalid command. Use .antibadword to see usage*",
    },
    sendOptions,
  );
}
async function handleBadwordDetection(sock, endsWith, key, toLowerCase, split) {
  const enabled = await fileHelper(endsWith);
  if (!enabled.enabled) {
    return;
  }
  if (!endsWith.endsWith("@g.us")) {
    return;
  }
  if (key.key.fromMe) {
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
  const text = sock.user.id.split(":")[0] + "@s.whatsapp.net";
  const found = groupMetadataResult.participants.find((item) => item.id === text);
  if (!found?.admin) {
    return;
  }
  const found2 = groupMetadataResult.participants.find((item) => item.id === split);
  if (found2?.admin) {
    return;
  }
  try {
    const options = {
      delete: key.key,
    };
    await sock.sendMessage(endsWith, options);
  } catch (err) {
    console.error("Error deleting message:", err);
    return;
  }
  switch (getAntiBadwordResult.action) {
    case "delete":
      await sock.sendMessage(endsWith, {
        text: "*@" + split.split("@")[0] + " bad words are not allowed here*",
        mentions: [split],
      });
      break;
    case "kick":
      try {
        await sock.groupParticipantsUpdate(endsWith, [split], "remove");
        await sock.sendMessage(endsWith, {
          text: "*@" + split.split("@")[0] + " has been kicked for using bad words*",
          mentions: [split],
        });
      } catch (err) {
        console.error("Error kicking user:", err);
      }
      break;
    case "warn": {
      const incrementWarningCountResult = await incrementWarningCount(endsWith, split);
      if (incrementWarningCountResult >= 3) {
        try {
          await sock.groupParticipantsUpdate(endsWith, [split], "remove");
          await resetWarningCount(endsWith, split);
          await sock.sendMessage(endsWith, {
            text: "*@" + split.split("@")[0] + " has been kicked after 3 warnings*",
            mentions: [split],
          });
        } catch (err) {
          console.error("Error kicking user after warnings:", err);
        }
      } else {
        await sock.sendMessage(endsWith, {
          text:
            "*@" +
            split.split("@")[0] +
            " warning " +
            incrementWarningCountResult +
            "/3 for using bad words*",
          mentions: [split],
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
