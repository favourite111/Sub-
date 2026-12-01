// Powered by Mr Frank
const { dirname } = require("path");
const fs = require("fs");
const path = require("path");
const { dataFile } = require("./paths.js");
const lightweightStore = require("./lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const dataFileResult = dataFile("userGroupData.json");
async function loadUserGroupData() {
  try {
    if (useDatabase) {
      const setting = await lightweightStore.getSetting("global", "userGroupData");
      return (
        setting || {
          antibadword: {},
          antilink: {},
          welcome: {},
          goodbye: {},
          chatbot: {},
          warnings: {},
          sudo: [],
          antitag: {},
        }
      );
    } else {
      if (!fs.existsSync(dataFileResult)) {
        const options = {
          antibadword: {},
          antilink: {},
          welcome: {},
          goodbye: {},
          chatbot: {},
          warnings: {},
          sudo: [],
          antitag: {},
        };
        fs.writeFileSync(dataFileResult, JSON.stringify(options, null, 2));
        return options;
      }
      const parsed = JSON.parse(fs.readFileSync(dataFileResult, "utf8"));
      return parsed;
    }
  } catch (err) {
    console.error("Error loading user group data:", err);
    return {
      antibadword: {},
      antilink: {},
      welcome: {},
      goodbye: {},
      chatbot: {},
      warnings: {},
      sudo: [],
      antitag: {},
    };
  }
}
async function saveUserGroupData(data) {
  try {
    if (useDatabase) {
      await lightweightStore.saveSetting("global", "userGroupData", data);
    } else {
      const dirnameResult = path.dirname(dataFileResult);
      if (!fs.existsSync(dirnameResult)) {
        fs.mkdirSync(dirnameResult, {
          recursive: true,
        });
      }
      fs.writeFileSync(dataFileResult, JSON.stringify(data, null, 2));
    }
    return true;
  } catch (err) {
    console.error("Error saving user group data:", err);
    return false;
  }
}
async function setAntilink(arg, arg2, arg3) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (!loadUserGroupDataResult.antilink) {
      loadUserGroupDataResult.antilink = {};
    }
    if (!loadUserGroupDataResult.antilink[arg]) {
      loadUserGroupDataResult.antilink[arg] = {};
    }
    loadUserGroupDataResult.antilink[arg] = {
      enabled: arg2 === "on",
      action: arg3 || "delete",
    };
    await saveUserGroupData(loadUserGroupDataResult);
    return true;
  } catch (err) {
    console.error("Error setting antilink:", err);
    return false;
  }
}
async function getAntilink(arg, arg2) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (!loadUserGroupDataResult.antilink || !loadUserGroupDataResult.antilink[arg]) {
      return null;
    }
    if (arg2 === "on") {
      return loadUserGroupDataResult.antilink[arg];
    } else {
      return null;
    }
  } catch (err) {
    console.error("Error getting antilink:", err);
    return null;
  }
}
async function removeAntilink(arg, arg2) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (loadUserGroupDataResult.antilink && loadUserGroupDataResult.antilink[arg]) {
      delete loadUserGroupDataResult.antilink[arg];
      await saveUserGroupData(loadUserGroupDataResult);
    }
    return true;
  } catch (err) {
    console.error("Error removing antilink:", err);
    return false;
  }
}
async function setAntitag(arg, arg2, arg3) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (!loadUserGroupDataResult.antitag) {
      loadUserGroupDataResult.antitag = {};
    }
    if (!loadUserGroupDataResult.antitag[arg]) {
      loadUserGroupDataResult.antitag[arg] = {};
    }
    loadUserGroupDataResult.antitag[arg] = {
      enabled: arg2 === "on",
      action: arg3 || "delete",
    };
    await saveUserGroupData(loadUserGroupDataResult);
    return true;
  } catch (err) {
    console.error("Error setting antitag:", err);
    return false;
  }
}
async function getAntitag(arg, arg2) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (!loadUserGroupDataResult.antitag || !loadUserGroupDataResult.antitag[arg]) {
      return null;
    }
    if (arg2 === "on") {
      return loadUserGroupDataResult.antitag[arg];
    } else {
      return null;
    }
  } catch (err) {
    console.error("Error getting antitag:", err);
    return null;
  }
}
async function removeAntitag(arg, arg2) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (loadUserGroupDataResult.antitag && loadUserGroupDataResult.antitag[arg]) {
      delete loadUserGroupDataResult.antitag[arg];
      await saveUserGroupData(loadUserGroupDataResult);
    }
    return true;
  } catch (err) {
    console.error("Error removing antitag:", err);
    return false;
  }
}
async function incrementWarningCount(arg, arg2) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (!loadUserGroupDataResult.warnings) {
      loadUserGroupDataResult.warnings = {};
    }
    if (!loadUserGroupDataResult.warnings[arg]) {
      loadUserGroupDataResult.warnings[arg] = {};
    }
    if (!loadUserGroupDataResult.warnings[arg][arg2]) {
      loadUserGroupDataResult.warnings[arg][arg2] = 0;
    }
    loadUserGroupDataResult.warnings[arg][arg2]++;
    await saveUserGroupData(loadUserGroupDataResult);
    return loadUserGroupDataResult.warnings[arg][arg2];
  } catch (err) {
    console.error("Error incrementing warning count:", err);
    return 0;
  }
}
async function resetWarningCount(arg, arg2) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (
      loadUserGroupDataResult.warnings &&
      loadUserGroupDataResult.warnings[arg] &&
      loadUserGroupDataResult.warnings[arg][arg2]
    ) {
      loadUserGroupDataResult.warnings[arg][arg2] = 0;
      await saveUserGroupData(loadUserGroupDataResult);
    }
    return true;
  } catch (err) {
    console.error("Error resetting warning count:", err);
    return false;
  }
}
async function isSudo(search) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    return loadUserGroupDataResult.sudo && loadUserGroupDataResult.sudo.includes(search);
  } catch (err) {
    console.error("Error checking sudo:", err);
    return false;
  }
}
async function addSudo(search) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (!loadUserGroupDataResult.sudo) {
      loadUserGroupDataResult.sudo = [];
    }
    if (!loadUserGroupDataResult.sudo.includes(search)) {
      loadUserGroupDataResult.sudo.push(search);
      await saveUserGroupData(loadUserGroupDataResult);
    }
    return true;
  } catch (err) {
    console.error("Error adding sudo:", err);
    return false;
  }
}
async function removeSudo(arg) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (!loadUserGroupDataResult.sudo) {
      loadUserGroupDataResult.sudo = [];
    }
    const indexOfResult = loadUserGroupDataResult.sudo.indexOf(arg);
    if (indexOfResult !== -1) {
      loadUserGroupDataResult.sudo.splice(indexOfResult, 1);
      await saveUserGroupData(loadUserGroupDataResult);
    }
    return true;
  } catch (err) {
    console.error("Error removing sudo:", err);
    return false;
  }
}
async function getSudoList() {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (Array.isArray(loadUserGroupDataResult.sudo)) {
      return loadUserGroupDataResult.sudo;
    } else {
      return [];
    }
  } catch (err) {
    console.error("Error getting sudo list:", err);
    return [];
  }
}
async function addWelcome(arg, arg2, arg3) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (!loadUserGroupDataResult.welcome) {
      loadUserGroupDataResult.welcome = {};
    }
    loadUserGroupDataResult.welcome[arg] = {
      enabled: arg2,
      message:
        arg3 ||
        "╔═⚔️ WELCOME ⚔️═╗\n║ 🛡️ User: {user}\n║ 🏰 Kingdom: {group}\n╠═══════════════╣\n║ 📜 Message:\n║ {description}\n╚═══════════════╝",
      channelId: "120363161513685998@newsletter",
    };
    await saveUserGroupData(loadUserGroupDataResult);
    return true;
  } catch (err) {
    console.error("Error in addWelcome:", err);
    return false;
  }
}
async function delWelcome(arg) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (loadUserGroupDataResult.welcome && loadUserGroupDataResult.welcome[arg]) {
      delete loadUserGroupDataResult.welcome[arg];
      await saveUserGroupData(loadUserGroupDataResult);
    }
    return true;
  } catch (err) {
    console.error("Error in delWelcome:", err);
    return false;
  }
}
async function isWelcomeOn(arg) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    return (
      loadUserGroupDataResult.welcome &&
      loadUserGroupDataResult.welcome[arg] &&
      loadUserGroupDataResult.welcome[arg].enabled
    );
  } catch (err) {
    console.error("Error in isWelcomeOn:", err);
    return false;
  }
}
async function addGoodbye(arg, arg2, arg3) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (!loadUserGroupDataResult.goodbye) {
      loadUserGroupDataResult.goodbye = {};
    }
    loadUserGroupDataResult.goodbye[arg] = {
      enabled: arg2,
      message:
        arg3 ||
        "╔═⚔️ GOODBYE ⚔️═╗\n║ 🛡️ User: {user}\n║ 🏰 Kingdom: {group}\n╠═══════════════╣\n║ ⚰️ We will never miss you!\n╚═══════════════╝",
      channelId: "120363161513685998@newsletter",
    };
    await saveUserGroupData(loadUserGroupDataResult);
    return true;
  } catch (err) {
    console.error("Error in addGoodbye:", err);
    return false;
  }
}
async function delGoodBye(arg) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (loadUserGroupDataResult.goodbye && loadUserGroupDataResult.goodbye[arg]) {
      delete loadUserGroupDataResult.goodbye[arg];
      await saveUserGroupData(loadUserGroupDataResult);
    }
    return true;
  } catch (err) {
    console.error("Error in delGoodBye:", err);
    return false;
  }
}
async function isGoodByeOn(arg) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    return (
      loadUserGroupDataResult.goodbye &&
      loadUserGroupDataResult.goodbye[arg] &&
      loadUserGroupDataResult.goodbye[arg].enabled
    );
  } catch (err) {
    console.error("Error in isGoodByeOn:", err);
    return false;
  }
}
async function getWelcome(arg) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (loadUserGroupDataResult.welcome && loadUserGroupDataResult.welcome[arg]) {
      return loadUserGroupDataResult.welcome[arg].message;
    } else {
      return null;
    }
  } catch (err) {
    console.error("Error in getWelcome:", err);
    return null;
  }
}
async function getGoodbye(arg) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (loadUserGroupDataResult.goodbye && loadUserGroupDataResult.goodbye[arg]) {
      return loadUserGroupDataResult.goodbye[arg].message;
    } else {
      return null;
    }
  } catch (err) {
    console.error("Error in getGoodbye:", err);
    return null;
  }
}
async function setAntiBadword(arg, arg2, arg3) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (!loadUserGroupDataResult.antibadword) {
      loadUserGroupDataResult.antibadword = {};
    }
    if (!loadUserGroupDataResult.antibadword[arg]) {
      loadUserGroupDataResult.antibadword[arg] = {};
    }
    const options = {
      enabled: arg2 === "on",
      action: arg3 || "delete",
    };
    loadUserGroupDataResult.antibadword[arg] = options;
    await saveUserGroupData(loadUserGroupDataResult);
    return true;
  } catch (err) {
    console.error("Error setting antibadword:", err);
    return false;
  }
}
async function getAntiBadword(arg, arg2) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (!loadUserGroupDataResult.antibadword || !loadUserGroupDataResult.antibadword[arg]) {
      return null;
    }
    const result = loadUserGroupDataResult.antibadword[arg];
    if (arg2 === "on") {
      return result;
    } else {
      return null;
    }
  } catch (err) {
    console.error("Error getting antibadword:", err);
    return null;
  }
}
async function removeAntiBadword(arg, arg2) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (loadUserGroupDataResult.antibadword && loadUserGroupDataResult.antibadword[arg]) {
      delete loadUserGroupDataResult.antibadword[arg];
      await saveUserGroupData(loadUserGroupDataResult);
    }
    return true;
  } catch (err) {
    console.error("Error removing antibadword:", err);
    return false;
  }
}
async function setChatbot(arg, arg2) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (!loadUserGroupDataResult.chatbot) {
      loadUserGroupDataResult.chatbot = {};
    }
    const options = {
      enabled: arg2,
    };
    loadUserGroupDataResult.chatbot[arg] = options;
    await saveUserGroupData(loadUserGroupDataResult);
    return true;
  } catch (err) {
    console.error("Error setting chatbot:", err);
    return false;
  }
}
async function getChatbot(arg) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    return loadUserGroupDataResult.chatbot?.[arg] || null;
  } catch (err) {
    console.error("Error getting chatbot:", err);
    return null;
  }
}
async function removeChatbot(arg) {
  try {
    const loadUserGroupDataResult = await loadUserGroupData();
    if (loadUserGroupDataResult.chatbot && loadUserGroupDataResult.chatbot[arg]) {
      delete loadUserGroupDataResult.chatbot[arg];
      await saveUserGroupData(loadUserGroupDataResult);
    }
    return true;
  } catch (err) {
    console.error("Error removing chatbot:", err);
    return false;
  }
}
module.exports.setAntilink = setAntilink;
module.exports.getAntilink = getAntilink;
module.exports.removeAntilink = removeAntilink;
module.exports.setAntitag = setAntitag;
module.exports.getAntitag = getAntitag;
module.exports.removeAntitag = removeAntitag;
module.exports.incrementWarningCount = incrementWarningCount;
module.exports.resetWarningCount = resetWarningCount;
module.exports.isSudo = isSudo;
module.exports.addSudo = addSudo;
module.exports.removeSudo = removeSudo;
module.exports.getSudoList = getSudoList;
module.exports.addWelcome = addWelcome;
module.exports.delWelcome = delWelcome;
module.exports.isWelcomeOn = isWelcomeOn;
module.exports.getWelcome = getWelcome;
module.exports.addGoodbye = addGoodbye;
module.exports.delGoodBye = delGoodBye;
module.exports.isGoodByeOn = isGoodByeOn;
module.exports.getGoodbye = getGoodbye;
module.exports.setAntiBadword = setAntiBadword;
module.exports.getAntiBadword = getAntiBadword;
module.exports.removeAntiBadword = removeAntiBadword;
module.exports.setChatbot = setChatbot;
module.exports.getChatbot = getChatbot;
module.exports.removeChatbot = removeChatbot;
module.exports.loadUserGroupData = loadUserGroupData;
module.exports.saveUserGroupData = saveUserGroupData;
