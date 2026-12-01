// Powered by Mr Frank
async function isAdmin(sock, chatId, senderId) {
  try {
    const groupMetadataResult = await sock.groupMetadata(chatId);
    const participants = groupMetadataResult.participants || [];
    const botId = sock.user?.id || "";
    const botLid = sock.user?.lid || "";
    const botNumber = botId.includes(":")
      ? botId.split(":")[0]
      : botId.includes("@")
        ? botId.split("@")[0]
        : botId;
    const botNumberAlt = botId.includes("@") ? botId.split("@")[0] : botId;
    const botLidNumber = botLid.includes(":")
      ? botLid.split(":")[0]
      : botLid.includes("@")
        ? botLid.split("@")[0]
        : botLid;
    const botLidAlt = botLid.includes("@") ? botLid.split("@")[0] : botLid;
    const senderNumber = senderId.includes(":")
      ? senderId.split(":")[0]
      : senderId.includes("@")
        ? senderId.split("@")[0]
        : senderId;
    const senderNumberAlt = senderId.includes("@") ? senderId.split("@")[0] : senderId;
    const isBotAdmin = participants.some((member) => {
      const memberPhone = member.phoneNumber ? member.phoneNumber.split("@")[0] : "";
      const memberId = member.id ? member.id.split("@")[0] : "";
      const memberLid = member.lid ? member.lid.split("@")[0] : "";
      const memberIdRaw = member.id || "";
      const memberLidRaw = member.lid || "";
      const memberLidNumber = memberLid.includes(":") ? memberLid.split(":")[0] : memberLid;
      const isBotMatch =
        botId === memberIdRaw ||
        botId === memberLidRaw ||
        botLid === memberLidRaw ||
        botLidNumber === memberLidNumber ||
        botLidAlt === memberLid ||
        botNumber === memberPhone ||
        botNumber === memberId ||
        botNumberAlt === memberPhone ||
        botNumberAlt === memberId ||
        (botLid && botLid.split("@")[0].split(":")[0] === memberLid);
      return isBotMatch && (member.admin === "admin" || member.admin === "superadmin");
    });
    const isSenderAdmin = participants.some((member) => {
      const memberPhone = member.phoneNumber ? member.phoneNumber.split("@")[0] : "";
      const memberId = member.id ? member.id.split("@")[0] : "";
      const memberLid = member.lid ? member.lid.split("@")[0] : "";
      const memberIdRaw = member.id || "";
      const memberLidRaw = member.lid || "";
      const isSenderMatch =
        senderId === memberIdRaw ||
        senderId === memberLidRaw ||
        senderNumber === memberPhone ||
        senderNumber === memberId ||
        senderNumberAlt === memberPhone ||
        senderNumberAlt === memberId ||
        (memberLid && senderNumberAlt === memberLid);
      return isSenderMatch && (member.admin === "admin" || member.admin === "superadmin");
    });
    const result = {
      isSenderAdmin: isSenderAdmin,
      isBotAdmin: isBotAdmin,
    };
    return result;
  } catch (err) {
    console.error("❌ Error in isAdmin:", err);
    return {
      isSenderAdmin: false,
      isBotAdmin: false,
    };
  }
}
module.exports = isAdmin;
