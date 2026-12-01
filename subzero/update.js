// Powered by Mr Frank
import config from "../config.js";
import { createRequire } from "module";
const createRequireResult = createRequire(import.meta.url);
import { exec } from "child_process";
import fs from "fs";
import path from "path";
import https from "https";
function fn(command) {
  return new Promise((resolve, reject) => {
    exec(
      command,
      {
        windowsHide: true,
      },
      (message, arg, arg2) => {
        if (message) {
          return reject(new Error((arg2 || arg || message.message || "").toString()));
        }
        resolve((arg || "").toString());
      },
    );
  });
}
async function fileHelper() {
  const joinedPath = path.join(process.cwd(), ".git");
  if (!fs.existsSync(joinedPath)) {
    return false;
  }
  try {
    await fn("git --version");
    return true;
  } catch {
    return false;
  }
}
async function fn2() {
  const trimmed = String(await fn("git rev-parse HEAD").catch(() => "unknown")).trim();
  await fn("git fetch --all --prune");
  const trimmed2 = String(await fn("git rev-parse origin/main")).trim();
  const value = trimmed === trimmed2;
  const value2 = value
    ? ""
    : await fn('git log --pretty=format:"%h %s (%an)" ' + trimmed + ".." + trimmed2).catch(
        () => "",
      );
  const value3 = value
    ? ""
    : await fn("git diff --name-status " + trimmed + " " + trimmed2).catch(() => "");
  await fn("git reset --hard " + trimmed2);
  await fn("git clean -fd");
  const options = {
    oldRev: trimmed,
    newRev: trimmed2,
    alreadyUpToDate: value,
    commits: value2,
    files: value3,
  };
  return options;
}
function fn3(startsWith, filePath, arg = new Set()) {
  return new Promise((resolve, reject) => {
    try {
      if (arg.has(startsWith) || arg.size > 5) {
        return reject(new Error("Too many redirects"));
      }
      arg.add(startsWith);
      const startsWith2 = startsWith.startsWith("https://");
      const createRequireResultResult = createRequireResult("http");
      const value = startsWith2 ? https : createRequireResultResult;
      const cached = value.get(
        startsWith,
        {
          headers: {
            "User-Agent": "MegaBot-Updater/1.0",
            Accept: "*/*",
          },
        },
        (arg2) => {
          if ([301, 302, 303, 307, 308].includes(arg2.statusCode)) {
            const location = arg2.headers.location;
            if (!location) {
              return reject(new Error("HTTP " + arg2.statusCode + " without Location"));
            }
            const text = new URL(location, startsWith).toString();
            arg2.resume();
            return fn3(text, filePath, arg).then(resolve).catch(reject);
          }
          if (arg2.statusCode !== 200) {
            return reject(new Error("HTTP " + arg2.statusCode));
          }
          const stream = fs.createWriteStream(filePath);
          arg2.pipe(stream);
          stream.on("finish", () => stream.close(resolve));
          stream.on("error", (error) => {
            try {
              stream.close(() => {});
            } catch {}
            fs.unlink(filePath, () => reject(error));
          });
        },
      );
      cached.on("error", (error) => {
        fs.unlink(filePath, () => reject(error));
      });
    } catch (err) {
      reject(err);
    }
  });
}
async function fn4(arg, replace) {
  if (process.platform === "win32") {
    const text =
      "powershell -NoProfile -Command \"Expand-Archive -Path '" +
      arg +
      "' -DestinationPath '" +
      replace.replace(/\\/g, "/") +
      "' -Force\"";
    await fn(text);
    return;
  }
  try {
    await fn("command -v unzip");
    await fn("unzip -o '" + arg + "' -d '" + replace + "'");
    return;
  } catch {}
  try {
    await fn("command -v 7z");
    await fn("7z x -y '" + arg + "' -o'" + replace + "'");
    return;
  } catch {}
  try {
    await fn("busybox unzip -h");
    await fn("busybox unzip -o '" + arg + "' -d '" + replace + "'");
    return;
  } catch {}
  throw new Error(
    "No system unzip tool found (unzip/7z/busybox). Git mode is recommended on this panel.",
  );
}
function fileHelper2(pathPart, filePath, includes = [], pathPart2 = "", push = []) {
  if (!fs.existsSync(filePath)) {
    fs.mkdirSync(filePath, {
      recursive: true,
    });
  }
  for (const search of fs.readdirSync(pathPart)) {
    if (includes.includes(search)) {
      continue;
    }
    const joinedPath = path.join(pathPart, search);
    const joinedPath2 = path.join(filePath, search);
    const lstatSyncResult = fs.lstatSync(joinedPath);
    if (lstatSyncResult.isDirectory()) {
      fileHelper2(joinedPath, joinedPath2, includes, path.join(pathPart2, search), push);
    } else {
      fs.copyFileSync(joinedPath, joinedPath2);
      if (push) {
        push.push(path.join(pathPart2, search).replace(/\\/g, "/"));
      }
    }
  }
}
async function fileHelper3(arg, arg2, arg3, arg4) {
  const trimmed = (arg4 || config.updateZipUrl || process.env.UPDATE_ZIP_URL || "").trim();
  if (!trimmed) {
    throw new Error("No ZIP URL configured. Set config.updateZipUrl or UPDATE_ZIP_URL env.");
  }
  const joinedPath = path.join(process.cwd(), "temp");
  if (!fs.existsSync(joinedPath)) {
    fs.mkdirSync(joinedPath, {
      recursive: true,
    });
  }
  const joinedPath2 = path.join(joinedPath, "update.zip");
  await fn3(trimmed, joinedPath2);
  const joinedPath3 = path.join(joinedPath, "update_extract");
  if (fs.existsSync(joinedPath3)) {
    fs.rmSync(joinedPath3, {
      recursive: true,
      force: true,
    });
  }
  await fn4(joinedPath2, joinedPath3);
  const [item] = fs.readdirSync(joinedPath3).map((item2) => path.join(joinedPath3, item2));
  const value = fs.existsSync(item) && fs.lstatSync(item).isDirectory() ? item : joinedPath3;
  const items = [
    "node_modules",
    ".git",
    "session",
    "tmp",
    "tmp/",
    "temp",
    "data",
    "baileys_store.json",
  ];
  const items2 = [];
  let value2 = null;
  let value3 = null;
  try {
    const value4 = (await import("../config.js")).default;
    value2 = value4 && value4.ownerNumber ? String(value4.ownerNumber) : null;
    value3 = value4 && value4.botOwner ? String(value4.botOwner) : null;
  } catch {}
  fileHelper2(value, process.cwd(), items, "", items2);
  if (value2) {
    try {
      const joinedPath4 = path.join(process.cwd(), "config.js");
      if (fs.existsSync(joinedPath4)) {
        let fileContents = fs.readFileSync(joinedPath4, "utf8");
        fileContents = fileContents.replace(
          /ownerNumber:\s*'[^']*'/,
          "ownerNumber: '" + value2 + "'",
        );
        if (value3) {
          fileContents = fileContents.replace(/botOwner:\s*'[^']*'/, "botOwner: '" + value3 + "'");
        }
        fs.writeFileSync(joinedPath4, fileContents);
      }
    } catch {}
  }
  try {
    fs.rmSync(joinedPath3, {
      recursive: true,
      force: true,
    });
  } catch {}
  try {
    fs.rmSync(joinedPath2, {
      force: true,
    });
  } catch {}
  const options = {
    copiedFiles: items2,
  };
  return options;
}
async function fileHelper4() {
  try {
    const { existsSync } = await import("fs");
    if (existsSync("/.dockerenv")) {
      setTimeout(() => process.exit(1), 500);
      return;
    }
  } catch {}
  try {
    await fn("pm2 restart all");
    return;
  } catch {}
  try {
    const { spawn } = await import("child_process");
    const process2 = spawn(process.execPath, process.argv.slice(1), {
      detached: true,
      stdio: "ignore",
      cwd: process.cwd(),
      env: process.env,
    });
    process2.unref();
    setTimeout(() => process.exit(0), 1500);
    return;
  } catch {}
  setTimeout(() => process.exit(0), 500);
}
export default {
  command: "update",
  aliases: ["upgrade", "restart"],
  category: "owner",
  description: "Update bot from git or zip without stopping",
  usage: ".update [zip_url]",
  ownerOnly: true,
  async handler(sock, quoted, args, arg) {
    const { chatId, channelInfo } = arg;
    try {
      const content = {
        text: "🔄 Updating the bot, please wait…",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      let text = "";
      if (await fileHelper()) {
        const { oldRev, newRev, alreadyUpToDate, commits, files } = await fn2();
        if (alreadyUpToDate) {
          text = "✅ Already up to date\nCurrent: " + newRev.substring(0, 7);
        } else {
          text = "✅ Updated successfully!\n\n";
          text += "📌 Old: " + oldRev.substring(0, 7) + "\n";
          text += "📌 New: " + newRev.substring(0, 7) + "\n\n";
          if (commits) {
            const sliceResult = String(commits).split("\n").slice(0, 5);
            text +=
              "📝 Recent commits:\n" + sliceResult.map((item) => "• " + item).join("\n") + "\n\n";
          }
          if (files) {
            const sliceResult = String(files).split("\n").slice(0, 10);
            text += "📁 Changed files:\n" + sliceResult.map((item) => "• " + item).join("\n");
            if (String(files).split("\n").length > 10) {
              text += "\n... and " + (String(files).split("\n").length - 10) + " more";
            }
          }
        }
        await fn("npm install --no-audit --no-fund");
      } else {
        const arg2 = args[0] || null;
        const { copiedFiles } = await fileHelper3(sock, chatId, quoted, arg2);
        text = "✅ Updated from ZIP!\n\n";
        text += "📁 Files updated: " + copiedFiles.length + "\n\n";
        if (copiedFiles.length > 0) {
          const sliceResult = copiedFiles.slice(0, 10);
          text += "Recent changes:\n" + sliceResult.map((item) => "• " + item).join("\n");
          if (copiedFiles.length > 10) {
            text += "\n... and " + (copiedFiles.length - 10) + " more files";
          }
        }
      }
      try {
        delete createRequireResult.cache[createRequireResult.resolve("../config")];
        const value = (await import("../config.js")).default;
        const text2 = value.version || "unknown";
        text += "\n\n🔖 Version: " + text2;
      } catch {}
      const sendOptions2 = {
        quoted,
      };
      await sock.sendMessage(
        chatId,
        {
          text: text + "\n\n♻️ Restarting bot...",
          ...channelInfo,
        },
        sendOptions2,
      );
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await fileHelper4();
    } catch (err) {
      console.error("Update failed:", err);
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Update failed:\n" + String(err.message || err),
          ...channelInfo,
        },
        sendOptions,
      );
    }
  },
};
