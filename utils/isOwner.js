// Powered by Mr Frank
const config = require("../config.js");
const { isSudo } = require("./index.js");
function cleanJid(senderId) {
  if (!senderId) {
    return "";
  }
  return senderId.split(":")[0].split("@")[0];
}
async function isOwnerOrSudo(senderJid, sock = null, chatId = null) {
  const ownerClean = cleanJid(config.ownerNumber);
  const senderClean = cleanJid(senderJid);
  if (senderClean === ownerClean) {
    return true;
  }
  const isSudoUser = await isSudo(senderJid);
  if (isSudoUser) {
    return true;
  }
  if (sock && chatId && chatId.endsWith("@g.us") && senderJid.includes("@lid")) {
    try {
      const groupMetadataResult = await sock.groupMetadata(chatId);
      const participants = groupMetadataResult.participants || [];
      const found = participants.find((member) => member.lid === senderJid || member.id === senderJid);
      if (found) {
        const memberClean = cleanJid(found.id);
        if (memberClean === ownerClean || (await isSudo(found.id))) {
          return true;
        }
      }
    } catch (err) {}
  }
  return false;
}
function isOwnerOnly(senderJid) {
  const ownerClean = cleanJid(config.ownerNumber);
  const senderClean = cleanJid(senderJid);
  return senderClean === ownerClean;
}
async function getCleanName(senderJid, onWhatsApp) {
  if (!senderJid) {
    return "Unknown";
  }
  const cleanSender = cleanJid(senderJid);
  try {
    if (onWhatsApp) {
      const onWhatsAppResult = await onWhatsApp.onWhatsApp(senderJid);
      if (onWhatsAppResult && onWhatsAppResult[0] && onWhatsAppResult[0].exists) {
        return cleanSender;
      }
    }
  } catch (err) {}
  return cleanSender;
}
module.exports = isOwnerOrSudo;
module.exports.isOwnerOnly = isOwnerOnly;
module.exports.cleanJid = cleanJid;
module.exports.getCleanName = getCleanName;
