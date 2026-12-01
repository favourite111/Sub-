// Powered by Mr Frank
const config = require("../config.js");
const { isSudo } = require("./index.js");
function cleanJid(split) {
  if (!split) {
    return "";
  }
  return split.split(":")[0].split("@")[0];
}
async function fn(includes, sock = null, endsWith = null) {
  const cleanJidResult = cleanJid(config.ownerNumber);
  const cleanJidResult2 = cleanJid(includes);
  if (cleanJidResult2 === cleanJidResult) {
    return true;
  }
  const isSudo2 = await isSudo(includes);
  if (isSudo2) {
    return true;
  }
  if (sock && endsWith && endsWith.endsWith("@g.us") && includes.includes("@lid")) {
    try {
      const groupMetadataResult = await sock.groupMetadata(endsWith);
      const items = groupMetadataResult.participants || [];
      const found = items.find((item) => item.lid === includes || item.id === includes);
      if (found) {
        const cleanJidResult3 = cleanJid(found.id);
        if (cleanJidResult3 === cleanJidResult || (await isSudo(found.id))) {
          return true;
        }
      }
    } catch (err) {}
  }
  return false;
}
function isOwnerOnly(arg) {
  const cleanJidResult = cleanJid(config.ownerNumber);
  const cleanJidResult2 = cleanJid(arg);
  return cleanJidResult2 === cleanJidResult;
}
async function getCleanName(arg, onWhatsApp) {
  if (!arg) {
    return "Unknown";
  }
  const cleanJidResult = cleanJid(arg);
  try {
    if (onWhatsApp) {
      const onWhatsAppResult = await onWhatsApp.onWhatsApp(arg);
      if (onWhatsAppResult && onWhatsAppResult[0] && onWhatsAppResult[0].exists) {
        return cleanJidResult;
      }
    }
  } catch (err) {}
  return cleanJidResult;
}
module.exports = fn;
module.exports.isOwnerOnly = isOwnerOnly;
module.exports.cleanJid = cleanJid;
module.exports.getCleanName = getCleanName;
