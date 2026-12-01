// Powered by Mr Frank
async function fn(sock, chatId, arg) {
  try {
    const groupMetadataResult = await sock.groupMetadata(chatId);
    const items = groupMetadataResult.participants || [];
    const text = sock.user?.id || "";
    const text2 = sock.user?.lid || "";
    const value = text.includes(":")
      ? text.split(":")[0]
      : text.includes("@")
        ? text.split("@")[0]
        : text;
    const value2 = text.includes("@") ? text.split("@")[0] : text;
    const value3 = text2.includes(":")
      ? text2.split(":")[0]
      : text2.includes("@")
        ? text2.split("@")[0]
        : text2;
    const value4 = text2.includes("@") ? text2.split("@")[0] : text2;
    const value5 = arg.includes(":")
      ? arg.split(":")[0]
      : arg.includes("@")
        ? arg.split("@")[0]
        : arg;
    const value6 = arg.includes("@") ? arg.split("@")[0] : arg;
    const someResult = items.some((item) => {
      const value7 = item.phoneNumber ? item.phoneNumber.split("@")[0] : "";
      const value8 = item.id ? item.id.split("@")[0] : "";
      const value9 = item.lid ? item.lid.split("@")[0] : "";
      const text3 = item.id || "";
      const text4 = item.lid || "";
      const value10 = value9.includes(":") ? value9.split(":")[0] : value9;
      const text22 =
        text === text3 ||
        text === text4 ||
        text2 === text4 ||
        value3 === value10 ||
        value4 === value9 ||
        value === value7 ||
        value === value8 ||
        value2 === value7 ||
        value2 === value8 ||
        (text2 && text2.split("@")[0].split(":")[0] === value9);
      return text22 && (item.admin === "admin" || item.admin === "superadmin");
    });
    const someResult2 = items.some((item) => {
      const value7 = item.phoneNumber ? item.phoneNumber.split("@")[0] : "";
      const value8 = item.id ? item.id.split("@")[0] : "";
      const value9 = item.lid ? item.lid.split("@")[0] : "";
      const text3 = item.id || "";
      const text4 = item.lid || "";
      const value92 =
        arg === text3 ||
        arg === text4 ||
        value5 === value7 ||
        value5 === value8 ||
        value6 === value7 ||
        value6 === value8 ||
        (value9 && value6 === value9);
      return value92 && (item.admin === "admin" || item.admin === "superadmin");
    });
    const options = {
      isSenderAdmin: someResult2,
      isBotAdmin: someResult,
    };
    return options;
  } catch (err) {
    console.error("❌ Error in isAdmin:", err);
    return {
      isSenderAdmin: false,
      isBotAdmin: false,
    };
  }
}
module.exports = fn;
