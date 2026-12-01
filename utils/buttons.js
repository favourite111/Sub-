// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const { dataFile } = require("./paths.js");
const lightweightStore = require("./lightweight_store.js");
const createRequireResult = require;
const useDatabase =
  !!process.env.MONGO_URL ||
  !!process.env.POSTGRES_URL ||
  !!process.env.MYSQL_URL ||
  !!process.env.DB_URL ||
  !!process.env.DATABASE_URL;
const dataFileResult = dataFile("buttonmode.json");
async function isButtonMode() {
  try {
    if (useDatabase) {
      const setting = await lightweightStore.getSetting("global", "buttonmode");
      return setting?.enabled === true;
    }
    if (!fs.existsSync(dataFileResult)) {
      return false;
    }
    return JSON.parse(fs.readFileSync(dataFileResult, "utf-8"))?.enabled === true;
  } catch {
    return false;
  }
}
async function setButtonMode(arg) {
  try {
    if (useDatabase) {
      const options = {
        enabled: arg,
      };
      await lightweightStore.saveSetting("global", "buttonmode", options);
    } else {
      const dirnameResult = path.dirname(dataFileResult);
      if (!fs.existsSync(dirnameResult)) {
        fs.mkdirSync(dirnameResult, {
          recursive: true,
        });
      }
      const options = {
        enabled: arg,
      };
      fs.writeFileSync(dataFileResult, JSON.stringify(options, null, 2));
    }
  } catch (err) {
    console.error("[BUTTONMODE] Save error:", err.message);
  }
}
function listHelper(map = []) {
  return map.map((item) => {
    if (item.buttonParamsJson !== undefined) {
      return item;
    }
    if (item.name === "cta_url") {
      return {
        name: "cta_url",
        buttonParamsJson: JSON.stringify({
          display_text: item.text || "Open Link",
          url: item.url || "",
        }),
      };
    }
    if (item.name === "cta_copy") {
      const options = {
        display_text: item.text || "Copy",
        copy_code: item.copy_code || "",
      };
      return {
        name: "cta_copy",
        buttonParamsJson: JSON.stringify(options),
      };
    }
    if (item.name === "cta_call") {
      return {
        name: "cta_call",
        buttonParamsJson: JSON.stringify({
          display_text: item.text || "Call",
          phone_number: item.phone_number || "",
        }),
      };
    }
    if (item.name === "single_select") {
      return {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: item.title || item.text || "Select",
          sections: item.sections || [],
        }),
      };
    }
    return {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: item.text || "Select",
        id: item.id || item.text || "",
      }),
    };
  });
}
function listHelper2({ title, text, footer, buttons = [] }) {
  const joined = buttons
    .map((item) => {
      if (item.name === "cta_url") {
        return "🔗 " + item.text + ": " + (item.url || "");
      }
      if (item.name === "cta_copy") {
        return "📋 " + item.text + ": " + (item.copy_code || "");
      }
      return "▸ " + (item.text || item.id);
    })
    .join("\n");
  return (
    (title ? "*" + title + "*\n\n" : "") +
    (text || "") +
    (joined ? "\n\n" + joined : "") +
    (footer ? "\n\n> " + footer : "")
  );
}
async function sendButtons(sock, chatId, { title, text, footer, image, buttons = [] }, quoted) {
  const isButtonModeResult = await isButtonMode();
  const value = quoted
    ? {
        quoted,
      }
    : {};
  if (!isButtonModeResult) {
    const content = {
      title,
      text,
      footer,
      buttons,
    };
    const caption = listHelper2(content);
    if (image) {
      const options = {
        image,
        caption,
      };
      await sock.sendMessage(chatId, options, value);
    } else {
      const content2 = {
        text: caption,
      };
      await sock.sendMessage(chatId, content2, value);
    }
    return;
  }
  try {
    const createRequireResultResult = createRequireResult("gifted-btns");
    const sendButtons2 = createRequireResultResult.sendButtons;
    const value2 = listHelper(buttons);
    const text2 = title || "";
    const content = {
      ...(text2
        ? {
            title: text2,
          }
        : {}),
      text: text || "",
      footer: footer || "",
      ...(image
        ? {
            image,
          }
        : {}),
      buttons: value2,
    };
    await sendButtons2(sock, chatId, content);
  } catch (err) {
    console.error("[BUTTONS] gifted-btns error, falling back to plain text:", err.message);
    const content = {
      title,
      text,
      footer,
      buttons,
    };
    const caption = listHelper2(content);
    const value2 = quoted
      ? {
          quoted,
        }
      : {};
    if (image) {
      const options = {
        image,
        caption,
      };
      await sock.sendMessage(chatId, options, value2);
    } else {
      const content2 = {
        text: caption,
      };
      await sock.sendMessage(chatId, content2, value2);
    }
  }
}
async function sendInteractiveMessage(sock, chatId, data, quoted = {}) {
  try {
    const createRequireResultResult = createRequireResult("gifted-btns");
    return await createRequireResultResult.sendInteractiveMessage(sock, chatId, data, quoted);
  } catch (err) {
    console.error("[INTERACTIVE] gifted-btns error:", err.message);
    const jsonString = data.text || JSON.stringify(data);
    const value = quoted.quoted
      ? {
          quoted: quoted.quoted,
        }
      : {};
    const content = {
      text: jsonString,
    };
    await sock.sendMessage(chatId, content, value);
  }
}
module.exports.isButtonMode = isButtonMode;
module.exports.setButtonMode = setButtonMode;
module.exports.sendButtons = sendButtons;
module.exports.sendInteractiveMessage = sendInteractiveMessage;
