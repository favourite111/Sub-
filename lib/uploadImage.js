// Powered by Mr Frank
const axios = require("axios");
const form_data = require("form-data");
const { fromBuffer: fileTypeFromBuffer } = require("file-type");
async function uploadImage(length) {
  try {
    if (!Buffer.isBuffer(length)) {
      throw new Error("Invalid buffer");
    }
    if (length.length > 10485760) {
      throw new Error("File exceeds 10MB limit");
    }
    const fileTypeFromBufferResult = await fileTypeFromBuffer(length);
    if (!fileTypeFromBufferResult?.ext) {
      throw new Error("Unable to detect file type");
    }
    const form_data2 = new form_data();
    form_data2.append("reqtype", "fileupload");
    form_data2.append("userhash", "");
    form_data2.append("fileToUpload", length, "upload." + fileTypeFromBufferResult.ext);
    const response = await axios.post("https://catbox.moe/user/api.php", form_data2, {
      headers: form_data2.getHeaders(),
      timeout: 30000,
    });
    if (typeof response.data !== "string" || !response.data.startsWith("https://")) {
      throw new Error("Catbox upload failed");
    }
    return response.data;
  } catch (err) {
    console.error("[UPLOAD] Catbox error:", err.message);
    throw err;
  }
}
module.exports.uploadImage = uploadImage;
