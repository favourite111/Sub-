// Powered by Mr Frank
const { isJidGroup } = require("@whiskeysockets/baileys");
const { getAntilink, incrementWarningCount, resetWarningCount, isSudo } = require("../utils/index.js");
const isAdmin = require("../utils/isAdmin.js");
const config = require("../config.js");
const count = config.warnCount || 3;
function fn(arg) {
  const test = /(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/[^\s]*)?/i;
  return test.test(arg);
}
async function sendHelper(msg, sock) {
  const chatId = msg.key.remoteJid;
  if (!isJidGroup(chatId)) {
    return;
  }
  const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || "";
  if (!text || typeof text !== "string") {
    return;
  }
  const participant = msg.key.participant;
  if (!participant) {
    return;
  }
  try {
    const { isSenderAdmin } = await isAdmin(sock, chatId, participant);
    if (isSenderAdmin) {
      return;
    }
  } catch (err) {}
  const isSudo2 = await isSudo(participant);
  if (isSudo2) {
    return;
  }
  if (!fn(text.trim())) {
    return;
  }
  const getAntilinkResult = await getAntilink(chatId, "on");
  if (!getAntilinkResult) {
    return;
  }
  const action = getAntilinkResult.action;
  try {
    const options = {
      delete: msg.key,
    };
    await sock.sendMessage(chatId, options);
    switch (action) {
      case "delete":
        await sock.sendMessage(chatId, {
          text: "```@" + participant.split("@")[0] + " link are not allowed here```",
          mentions: [participant],
        });
        break;
      case "kick":
        await sock.groupParticipantsUpdate(chatId, [participant], "remove");
        await sock.sendMessage(chatId, {
          text: "```@" + participant.split("@")[0] + " has been kicked for sending links```",
          mentions: [participant],
        });
        break;
      case "warn":
        const incrementWarningCountResult = await incrementWarningCount(chatId, participant);
        if (incrementWarningCountResult >= count) {
          await sock.groupParticipantsUpdate(chatId, [participant], "remove");
          await resetWarningCount(chatId, participant);
          await sock.sendMessage(chatId, {
            text:
              "```@" +
              participant.split("@")[0] +
              " has been kicked after " +
              count +
              " warnings```",
            mentions: [participant],
          });
        } else {
          await sock.sendMessage(chatId, {
            text:
              "```@" +
              participant.split("@")[0] +
              " warning " +
              incrementWarningCountResult +
              "/" +
              count +
              " for sending links```",
            mentions: [participant],
          });
        }
        break;
    }
  } catch (err) {
    console.error("Error in Antilink:", err);
  }
}
const options = {
  Antilink: sendHelper,
};
module.exports = options;
