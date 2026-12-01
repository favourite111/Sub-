// Powered by Mr Frank
const axios = require("axios");
const form_data = require("form-data");
const fs = require("fs");
async function uploadToCatbox(arg) {
  try {
    const form_data2 = new form_data();
    form_data2.append("reqtype", "fileupload");
    form_data2.append("fileToUpload", fs.createReadStream(arg));
    const response = await axios.post("https://catbox.moe/user/api.php", form_data2, {
      headers: form_data2.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
    return {
      status: true,
      url: response.data.trim(),
    };
  } catch (err) {
    throw new Error("Catbox upload failed: " + err.message);
  }
}
async function uploadToPomf2(arg) {
  try {
    const form_data2 = new form_data();
    form_data2.append("files[]", fs.createReadStream(arg));
    const response = await axios.post("https://pomf2.lain.la/upload.php", form_data2, {
      headers: form_data2.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      timeout: 60000,
    });
    if (response.data.success && response.data.files && response.data.files.length > 0) {
      return {
        status: true,
        url: "https://pomf2.lain.la/f/" + response.data.files[0].url,
      };
    } else {
      throw new Error("Upload failed");
    }
  } catch (err) {
    throw new Error("Pomf2 upload failed: " + err.message);
  }
}
async function uploadToImgbb(filePath, arg) {
  try {
    const fileContents = fs.readFileSync(filePath);
    const text = fileContents.toString("base64");
    const form_data2 = new form_data();
    form_data2.append("image", text);
    const response = await axios.post("https://api.imgbb.com/1/upload?key=" + arg, form_data2, {
      headers: form_data2.getHeaders(),
    });
    if (response.data.success) {
      const options = {
        status: true,
        url: response.data.data.url,
        display_url: response.data.data.display_url,
        delete_url: response.data.data.delete_url,
      };
      return options;
    } else {
      throw new Error("Upload failed");
    }
  } catch (err) {
    throw new Error("Imgbb upload failed: " + err.message);
  }
}
async function uploadToFreeimage(arg) {
  try {
    const form_data2 = new form_data();
    form_data2.append("source", fs.createReadStream(arg));
    form_data2.append("type", "file");
    form_data2.append("action", "upload");
    const response = await axios.post(
      "https://freeimage.host/api/1/upload?key=6d207e02198a847aa98d0a2a901485a5",
      form_data2,
      {
        headers: form_data2.getHeaders(),
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      },
    );
    if (response.data.success) {
      const options = {
        status: true,
        url: response.data.image.url,
        display_url: response.data.image.display_url,
        delete_url: response.data.image.delete_url,
      };
      return options;
    } else {
      throw new Error("Upload failed");
    }
  } catch (err) {
    throw new Error("Freeimage upload failed: " + err.message);
  }
}
async function uploadToLitterbox(arg, search = "1h") {
  try {
    if (!["1h", "12h", "24h", "72h"].includes(search)) {
      search = "1h";
    }
    const form_data2 = new form_data();
    form_data2.append("reqtype", "fileupload");
    form_data2.append("time", search);
    form_data2.append("fileToUpload", fs.createReadStream(arg));
    const response = await axios.post(
      "https://litterbox.catbox.moe/resources/internals/api.php",
      form_data2,
      {
        headers: form_data2.getHeaders(),
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      },
    );
    return {
      status: true,
      url: response.data.trim(),
      expires: search,
    };
  } catch (err) {
    throw new Error("Litterbox upload failed: " + err.message);
  }
}
async function uploadToPixhost(arg) {
  try {
    const form_data2 = new form_data();
    form_data2.append("img", fs.createReadStream(arg));
    form_data2.append("content_type", "0");
    const response = await axios.post("https://api.pixhost.to/images", form_data2, {
      headers: form_data2.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
    if (response.data.show_url) {
      const show_url = response.data.show_url;
      const cached = await axios.get(show_url);
      const matchResult = cached.data.match(/<img id="image" src="([^"]+)"/);
      if (matchResult && matchResult[1]) {
        const options = {
          status: true,
          url: matchResult[1],
        };
        return options;
      }
    }
    throw new Error("Failed to extract image URL from Pixhost");
  } catch (err) {
    throw new Error("Pixhost upload failed: " + err.message);
  }
}
async function uploadToTmpfiles(arg) {
  try {
    const form_data2 = new form_data();
    form_data2.append("file", fs.createReadStream(arg));
    const response = await axios.post("https://tmpfiles.org/api/v1/upload", form_data2, {
      headers: form_data2.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
    if (response.data.status === "success") {
      const url = response.data.data.url;
      const replaced = url.replace("tmpfiles.org/", "tmpfiles.org/dl/");
      const options = {
        status: true,
        url: replaced,
        page_url: url,
      };
      return options;
    } else {
      throw new Error("Upload failed");
    }
  } catch (err) {
    throw new Error("Tmpfiles upload failed: " + err.message);
  }
}
async function uploadToQuax(arg) {
  try {
    const form_data2 = new form_data();
    form_data2.append("files[]", fs.createReadStream(arg));
    const response = await axios.post("https://qu.ax/upload.php", form_data2, {
      headers: form_data2.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
    if (response.data.success && response.data.files && response.data.files.length > 0) {
      const options = {
        status: true,
        url: response.data.files[0].url,
      };
      return options;
    } else {
      throw new Error("Upload failed");
    }
  } catch (err) {
    throw new Error("Qu.ax upload failed: " + err.message);
  }
}
async function uploadToX0(arg) {
  try {
    const form_data2 = new form_data();
    form_data2.append("file", fs.createReadStream(arg));
    const response = await axios.post("https://x0.at/", form_data2, {
      headers: form_data2.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
    return {
      status: true,
      url: response.data.trim(),
    };
  } catch (err) {
    throw new Error("X0.at upload failed: " + err.message);
  }
}
async function uploadToUguu(arg) {
  try {
    const form_data2 = new form_data();
    form_data2.append("files[]", fs.createReadStream(arg));
    const response = await axios.post("https://uguu.se/upload.php", form_data2, {
      headers: {
        ...form_data2.getHeaders(),
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });
    if (response.data && response.data.success && response.data.files && response.data.files[0]) {
      const options = {
        status: true,
        url: response.data.files[0].url,
      };
      return options;
    } else {
      throw new Error("Invalid response structure");
    }
  } catch (err) {
    throw new Error("Uguu upload failed: " + err.message);
  }
}
async function uploadFile(arg) {
  const items = [
    {
      name: "Catbox",
      fn: () => uploadToCatbox(arg),
    },
    {
      name: "Qu.ax",
      fn: () => uploadToQuax(arg),
    },
    {
      name: "Uguu",
      fn: () => uploadToUguu(arg),
    },
    {
      name: "Pomf2",
      fn: () => uploadToPomf2(arg),
    },
    {
      name: "Tmpfiles",
      fn: () => uploadToTmpfiles(arg),
    },
    {
      name: "Freeimage",
      fn: () => uploadToFreeimage(arg),
    },
    {
      name: "Pixhost",
      fn: () => uploadToPixhost(arg),
    },
  ];
  for (const value of items) {
    try {
      console.log("[Upload] Trying " + value.name + "...");
      const value2 = await value.fn();
      console.log("[Upload] ✓ Success with " + value.name);
      const options = {
        ...value2,
      };
      options.service = value.name;
      return options;
    } catch (err) {
      console.error("[Upload] ✗ " + value.name + " failed:", err.message);
      continue;
    }
  }
  throw new Error("All upload services failed");
}
module.exports.uploadToCatbox = uploadToCatbox;
module.exports.uploadToPomf2 = uploadToPomf2;
module.exports.uploadToImgbb = uploadToImgbb;
module.exports.uploadToFreeimage = uploadToFreeimage;
module.exports.uploadToLitterbox = uploadToLitterbox;
module.exports.uploadToUguu = uploadToUguu;
module.exports.uploadToPixhost = uploadToPixhost;
module.exports.uploadToTmpfiles = uploadToTmpfiles;
module.exports.uploadToQuax = uploadToQuax;
module.exports.uploadToX0 = uploadToX0;
module.exports.uploadFile = uploadFile;
