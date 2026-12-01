// Powered by Mr Frank
import { fileURLToPath } from "url";
import { dirname } from "path";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import fs from "fs";
import { dataFile } from "./paths.js";
import config from "../config.js";
import lightweightStore from "./lightweight_store.js";
import commandHandler from "./commandHandler.js";
import { printMessage, printLog } from "./print.js";
import { isBanned } from "./isBanned.js";
import { isSudo } from "./index.js";
import isOwner from "./isOwner.js";
import isAdmin from "./isAdmin.js";
import { handleAutoread } from "../subzero/autoread.js";
import { handleAutotypingForMessage, showTypingAfterCommand } from "../subzero/autotyping.js";
import { storeMessage, handleMessageRevocation } from "../subzero/antidelete.js";
import { storeMessage as storeMessage2, handleEditedMessage } from "../subzero/antiedit.js";
import { handleViewOnceMessage } from "../subzero/antiviewonce.js";
import { handleAutoDownload } from "../subzero/autodownload.js";
import { handleBadwordDetection } from "./antibadword.js";
import { handleLinkDetection } from "../subzero/antilink.js";
import { handleTagDetection } from "../subzero/antitag.js";
import { handleMentionDetection } from "../subzero/mention.js";
import { handleChatbotResponse } from "../subzero/chatbot.js";
import { handleLocalBotMessage } from "../subzero/localbot.js";
import { handleTicTacToeMove } from "../subzero/tictactoe.js";
import { handleAutoReply } from "../subzero/autoreply.js";
import { handleAntiSpam, invalidateGroupCache } from "../subzero/antispam.js";
import { addCommandReaction } from "./reactions.js";
import { writeErrorLog } from "./logger.js";
import { channelInfo } from "./messageConfig.js";
import { cachedCall, cacheGet, cacheSet } from "./fastCache.js";
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const dataFileResult = dataFile("sticker_commands.json");
function fn() {
  return cachedCall("botMode", 5000, () => lightweightStore.getBotMode());
}
function fn2() {
  return cachedCall("stealthMode", 10000, () =>
    lightweightStore.getSetting("global", "stealthMode"),
  );
}
function fn3(arg) {
  return cachedCall("banned:" + arg, 30000, () => isBanned(arg));
}
function fn4(arg) {
  return cachedCall("sudo:" + arg, 30000, () => isSudo(arg));
}
function fn5(arg, arg2, arg3) {
  const text = "ownerSudo:" + arg;
  const cacheGetResult = cacheGet(text);
  if (cacheGetResult !== undefined) {
    return Promise.resolve(cacheGetResult);
  }
  return isOwner(arg, arg2, arg3).then((arg4) => cacheSet(text, arg4, 30000));
}
async function fileHelper() {
  return cachedCall("stickerCmds", 30000, async () => {
    if (flag) {
      return (await lightweightStore.getSetting("global", "stickerCommands")) || {};
    }
    try {
      if (!fs.existsSync(dataFileResult)) {
        return {};
      }
      return JSON.parse(fs.readFileSync(dataFileResult, "utf8"));
    } catch {
      return {};
    }
  });
}
function ignoreRejection(value) {
  if (value && typeof value.catch === "function") {
    value.catch(() => {});
  }
}
async function handleMessages(sock, ev) {
  try {
    const { messages, type } = ev;
    if (type !== "notify") {
      return;
    }
    const message = messages[0];
    if (!message?.message) {
      return;
    }
    ignoreRejection(printMessage(message, sock));
    const chatId = message.key.remoteJid;
    const endsWithResult = chatId.endsWith("@g.us");
    if (chatId === "120363404082008434@newsletter") {
      try {
        const newsletterServerId = message.newsletterServerId;
        if (newsletterServerId) {
          const items = ["❤️", "👍", "😮", "😎", "💀"];
          const value = items[Math.floor(Math.random() * items.length)];
          await sock.newsletterReactMessage(chatId, newsletterServerId.toString(), value);
        }
      } catch (err) {}
      return;
    }
    if (message.message?.protocolMessage?.type === 0) {
      printLog("info", "Message deletion detected");
      ignoreRejection(handleMessageRevocation(sock, message));
      return;
    }
    ignoreRejection(storeMessage(sock, message));
    storeMessage2(message.key.remoteJid, message.key.id, message);
    ignoreRejection(handleViewOnceMessage(sock, message));
    if (message.message?.editedMessage || message.message?.protocolMessage?.editedMessage) {
      ignoreRejection(handleEditedMessage(sock, message));
      return;
    }
    ignoreRejection(
      (async () => {
        try {
          const enabled = await fn2();
          if (!enabled?.enabled) {
            await handleAutoread(sock, message);
          }
        } catch {
          await handleAutoread(sock, message);
        }
      })(),
    );
    if (message.pushName && sock.store?.contacts) {
      const remoteJid = message.key.participant || message.key.remoteJid;
      if (remoteJid) {
        sock.store.contacts[remoteJid] = {
          ...sock.store.contacts[remoteJid],
          id: remoteJid,
          notify: message.pushName,
          name: message.pushName,
        };
        const jid = sock.decodeJid?.(remoteJid);
        if (jid && jid !== remoteJid) {
          sock.store.contacts[jid] = {
            ...sock.store.contacts[jid],
            id: jid,
            notify: message.pushName,
            name: message.pushName,
          };
        }
      }
    }
    const remoteJid = message.key.participant || message.key.remoteJid;
    let remoteJid2 = remoteJid;
    if (remoteJid?.includes("@lid") && sock.store?.contacts) {
      const contacts = sock.store.contacts;
      const found = Object.keys(contacts).find(
        (item4) =>
          contacts[item4]?.lid === remoteJid ||
          contacts[item4]?.lid?.split(":")[0] === remoteJid.split("@")[0],
      );
      if (found?.includes("@s.whatsapp.net")) {
        remoteJid2 = found;
      }
    }
    if (chatId === "status@broadcast") {
      if (config.autoStatusReact === "true") {
        try {
          const value = sock.decodeJid ? sock.decodeJid(sock.user.id) : sock.user.id;
          const items = [
            "❤️",
            "🌹",
            "😇",
            "❄️",
            "💥",
            "💯",
            "🔥",
            "💫",
            "💎",
            "💗",
            "🤍",
            "🖤",
            "👀",
            "🙌",
            "🙆",
            "🇿🇼",
            "🥰",
            "💐",
            "😎",
            "🤎",
            "✅",
            "🫀",
            "🧡",
            "😁",
            "😄",
            "🌸",
            "🕊️",
            "🌷",
            "⛅",
            "🌟",
            "✨",
            "💜",
            "💙",
            "🌝",
            "💚",
          ];
          await sock.sendMessage(
            chatId,
            {
              react: {
                text: items[Math.floor(Math.random() * items.length)],
                key: message.key,
              },
            },
            {
              statusJidList: [message.key.participant, value],
            },
          );
        } catch (err) {}
      }
      if (config.autoStatusReply === "true") {
        try {
          const participant = message.key.participant;
          const content = {
            text: config.autoStatusMsg || "❄️ Seen your status!",
          };
          const sendOptions = {
            quoted: message,
          };
          if (participant) {
            await sock.sendMessage(participant, content, sendOptions);
          }
        } catch (err) {}
      }
      return;
    }
    if (message.message?.stickerMessage) {
      const fileSha256 = message.message.stickerMessage.fileSha256;
      if (fileSha256) {
        const text = Buffer.from(fileSha256).toString("base64");
        const value = await fileHelper();
        if (value[text]) {
          const text2 = value[text].text;
          const [item, ...rest] = text2.split(" ");
          let value2 = null;
          let text3 = "";
          for (const value3 of config.prefixes) {
            value2 = commandHandler.getCommand((value3 + item).toLowerCase(), config.prefixes);
            if (value2) {
              text3 = value3;
              break;
            }
          }
          if (value2) {
            const [item2, item3] = await Promise.all([
              fn3(remoteJid2),
              fn5(remoteJid2, sock, chatId),
            ]);
            if (item2) {
              return;
            }
            const item32 = message.key.fromMe || item3;
            const value3 = await fn();
            const flag2 =
              item32 ||
              value3 === "public" ||
              (value3 === "groups" && endsWithResult) ||
              (value3 === "inbox" && !endsWithResult);
            if (!flag2) {
              return;
            }
            if (value2.ownerOnly && !message.key.fromMe && !item3) {
              const content = {
                text: "ℹ️ *Owner/sudo only!*",
                ...channelInfo,
              };
              const sendOptions = {
                quoted: message,
              };
              return sock.sendMessage(chatId, content, sendOptions);
            }
            if (value2.groupOnly && !endsWithResult) {
              const content = {
                text: "ℹ️ *Groups only!*",
                ...channelInfo,
              };
              const sendOptions = {
                quoted: message,
              };
              return sock.sendMessage(chatId, content, sendOptions);
            }
            let flag3 = false;
            let flag4 = false;
            if (value2.adminOnly && endsWithResult) {
              const isAdminResult = await isAdmin(sock, chatId, remoteJid2);
              flag3 = isAdminResult.isSenderAdmin;
              flag4 = isAdminResult.isBotAdmin;
            }
            const pollMessage = {
              key: message.key,
              message: {
                extendedTextMessage: {
                  text: text3 + text2,
                  contextInfo: message.message.stickerMessage.contextInfo || {},
                },
              },
              messageTimestamp: message.messageTimestamp,
              pushName: message.pushName,
              broadcast: message.broadcast,
            };
            const options = {
              chatId,
              senderId: remoteJid2,
              isGroup: endsWithResult,
              isSenderAdmin: flag3,
              isBotAdmin: flag4,
              senderIsOwnerOrSudo: item3,
              isOwnerOrSudoCheck: item32,
              isOwner: item32,
              channelInfo,
              rawText: text3 + text2,
              userMessage: (text3 + text2).toLowerCase(),
              messageText: text3 + text2,
              config,
            };
            try {
              await value2.handler(sock, pollMessage, rest, options);
              ignoreRejection(addCommandReaction(sock, message));
              ignoreRejection(showTypingAfterCommand(sock, chatId));
            } catch (err) {
              printLog("error", "Sticker cmd error [" + text2 + "]: " + err.message);
              const content = {
                text: "❌ " + err.message,
                ...channelInfo,
              };
              const sendOptions = {
                quoted: message,
              };
              ignoreRejection(sock.sendMessage(chatId, content, sendOptions));
            }
          }
          return;
        }
      }
    }
    const text =
      message.message?.conversation ||
      message.message?.extendedTextMessage?.text ||
      message.message?.imageMessage?.caption ||
      message.message?.videoMessage?.caption ||
      message.message?.buttonsResponseMessage?.selectedButtonId ||
      "";
    const trimmed = text.trim();
    const lower = trimmed.toLowerCase();
    const found = config.prefixes.find((item4) => lower.startsWith(item4));
    const getCommandResult = commandHandler.getCommand(lower, config.prefixes);
    if (/^[1-9]$/.test(lower) || lower === "surrender") {
      ignoreRejection(handleTicTacToeMove(sock, chatId, remoteJid2, lower));
      return;
    }
    if (message.message?.buttonsResponseMessage) {
      const selectedButtonId = message.message.buttonsResponseMessage.selectedButtonId;
      printLog("info", "Button response: " + selectedButtonId);
      if (selectedButtonId === "channel") {
        const sendOptions = {
          quoted: message,
        };
        ignoreRejection(
          sock.sendMessage(
            chatId,
            {
              text: "*Join our Channel:*\n[https://whatsapp.com/channel/0029VagJIAr3bbVBCpEkAM07](https://whatsapp.com/channel/0029VagJIAr3bbVBCpEkAM07)",
            },
            sendOptions,
          ),
        );
        return;
      } else if (selectedButtonId === "owner") {
        const value = (await import("../subzero/owner.js")).default;
        ignoreRejection(value.handler?.(sock, chatId, "", {}));
        return;
      } else if (selectedButtonId === "support") {
        const sendOptions = {
          quoted: message,
        };
        ignoreRejection(
          sock.sendMessage(
            chatId,
            {
              text: "*Support*\n\nhttps://whatsapp.com/channel/0029VagJIAr3bbVBCpEkAM07",
            },
            sendOptions,
          ),
        );
        return;
      }
    }
    if (!found && !getCommandResult) {
      ignoreRejection(handleAutotypingForMessage(sock, chatId, lower));
      if (endsWithResult) {
        ignoreRejection(handleTagDetection(sock, chatId, message, remoteJid2));
        ignoreRejection(handleMentionDetection(sock, chatId, message));
        const value = await fn();
        const value2 = await fn5(remoteJid2, sock, chatId);
        const value22 = message.key.fromMe || value2;
        const value222 =
          value === "public" ||
          (value === "groups" && endsWithResult) ||
          (value === "inbox" && !endsWithResult) ||
          value22;
        if (value222) {
          const handleLocalBotMessageResult = await handleLocalBotMessage(
            sock,
            message,
            chatId,
            lower,
            remoteJid2,
            channelInfo,
          );
          if (!handleLocalBotMessageResult) {
            ignoreRejection(handleChatbotResponse(sock, chatId, message, lower, remoteJid2));
          }
        }
      }
      return;
    }
    const [item, item2, item3] = await Promise.all([
      fn3(remoteJid2),
      fn5(remoteJid2, sock, chatId),
      fn(),
    ]);
    if (item && !lower.startsWith(".unban")) {
      if (Math.random() < 0.1) {
        printLog("warning", "Banned user: " + remoteJid2.split("@")[0]);
        const content = {
          text: "You are banned from using the bot. Contact an admin to get unbanned.",
          ...channelInfo,
        };
        ignoreRejection(sock.sendMessage(chatId, content));
      }
      return;
    }
    const item22 = message.key.fromMe || item2;
    ignoreRejection(
      lightweightStore.incrementMessageCount(
        chatId,
        message.key.fromMe ? sock.user?.id || remoteJid2 : remoteJid2,
        message.key.fromMe ? sock.user?.name || "Me" : message.pushName,
      ),
    );
    if (!message.key.fromMe) {
      ignoreRejection(handleAutoDownload(sock, message, chatId, trimmed, endsWithResult));
    }
    if (!message.key.fromMe && !getCommandResult) {
      const handleAutoReply2 = await handleAutoReply(sock, chatId, message, lower);
      if (handleAutoReply2) {
        return;
      }
    }
    const flag2 = cacheGet("sudo:" + remoteJid2) ?? false;
    if (!endsWithResult && !message.key.fromMe && !flag2) {
      try {
        const value = (await import("../subzero/pmblocker.js")).default;
        const value2 = await value?.readState?.();
        if (value2?.enabled) {
          printLog("warning", "PM blocked: " + remoteJid2.split("@")[0]);
          const content = {
            text: value2.message || "Private messages are blocked.",
          };
          await sock.sendMessage(chatId, content);
          await new Promise((resolve) => setTimeout(resolve, 1500));
          ignoreRejection(sock.updateBlockStatus(chatId, "block"));
          return;
        }
      } catch (err) {
        printLog("error", "PM blocker: " + err.message);
      }
    }
    if (endsWithResult && lower) {
      ignoreRejection(
        Promise.all([
          handleBadwordDetection(sock, chatId, message, lower, remoteJid2),
          handleLinkDetection(sock, chatId, message, lower, remoteJid2),
        ]),
      );
    }
    if (endsWithResult && !message.key.fromMe && !item2) {
      const handleAntiSpam2 = await handleAntiSpam(sock, chatId, message, remoteJid2, item2);
      if (handleAntiSpam2) {
        return;
      }
    }
    if (!getCommandResult) {
      if (endsWithResult) {
        ignoreRejection(handleTagDetection(sock, chatId, message, remoteJid2));
        ignoreRejection(handleMentionDetection(sock, chatId, message));
        const item222 =
          item3 === "public" ||
          (item3 === "groups" && endsWithResult) ||
          (item3 === "inbox" && !endsWithResult) ||
          item22;
        if (item222) {
          const handleLocalBotMessageResult = await handleLocalBotMessage(
            sock,
            message,
            chatId,
            lower,
            remoteJid2,
            channelInfo,
          );
          if (!handleLocalBotMessageResult) {
            ignoreRejection(handleChatbotResponse(sock, chatId, message, lower, remoteJid2));
          }
        }
      }
      return;
    }
    const flag3 =
      item22 ||
      item3 === "public" ||
      (item3 !== "private" &&
        item3 !== "self" &&
        ((item3 === "groups" && endsWithResult) || (item3 === "inbox" && !endsWithResult)));
    if (!flag3) {
      return;
    }
    let value;
    if (found) {
      value = trimmed.slice(found.length).trim().split(/\s+/).slice(1);
    } else {
      value = trimmed.trim().split(/\s+/).slice(1);
    }
    if (getCommandResult.strictOwnerOnly) {
      const { isOwnerOnly } = await import("./isOwner.js");
      if (!message.key.fromMe && !isOwnerOnly(remoteJid2)) {
        const content = {
          text: "ℹ️ *This command is only available for the bot owner!*\n\n_Sudo users cannot manage other sudo users._",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        return sock.sendMessage(chatId, content, sendOptions);
      }
    }
    if (getCommandResult.ownerOnly && !message.key.fromMe && !item2) {
      const content = {
        text: "ℹ️ *This command is only available for the owner or sudo users!*",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      return sock.sendMessage(chatId, content, sendOptions);
    }
    if (getCommandResult.groupOnly && !endsWithResult) {
      const content = {
        text: "ℹ️ *This command can only be used in groups!*",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      return sock.sendMessage(chatId, content, sendOptions);
    }
    let flag4 = false;
    let flag5 = false;
    if (getCommandResult.adminOnly && endsWithResult) {
      const isAdminResult = await isAdmin(sock, chatId, remoteJid2);
      flag4 = isAdminResult.isSenderAdmin;
      flag5 = isAdminResult.isBotAdmin;
      if (!flag5) {
        const content = {
          text: "ℹ️ *Please make the bot an admin to use this command.*",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        return sock.sendMessage(chatId, content, sendOptions);
      }
      if (!flag4 && !message.key.fromMe && !item2) {
        const content = {
          text: "ℹ️ *Sorry, only group admins can use this command.*",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        return sock.sendMessage(chatId, content, sendOptions);
      }
    }
    const options = {
      chatId,
      senderId: remoteJid2,
      isGroup: endsWithResult,
      isSenderAdmin: flag4,
      isBotAdmin: flag5,
      senderIsOwnerOrSudo: item2,
      isOwnerOrSudoCheck: item22,
      isOwner: item22,
      channelInfo,
      rawText: text,
      userMessage: lower,
      messageText: trimmed,
      config,
    };
    const options2 = options;
    try {
      await getCommandResult.handler(sock, message, value, options2);
      ignoreRejection(addCommandReaction(sock, message));
      ignoreRejection(showTypingAfterCommand(sock, chatId));
    } catch (err) {
      printLog("error", "Command error [" + getCommandResult.command + "]: " + err.message);
      console.error(err.stack);
      const content = {
        text: "❌ Error: " + err.message,
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      ignoreRejection(sock.sendMessage(chatId, content, sendOptions));
      try {
        writeErrorLog({
          command: getCommandResult.command,
          error: err.message,
          stack: err.stack,
          timestamp: new Date().toISOString(),
          user: remoteJid2,
          chat: chatId,
        });
      } catch {}
    }
  } catch (err) {
    printLog("error", "Message handler error: " + err.message);
    console.error(err.stack);
    const remoteJid = ev.messages?.[0]?.key?.remoteJid;
    if (remoteJid) {
      try {
        const content = {
          text: "ℹ️ *Failed to process message!*",
          ...channelInfo,
        };
        await sock.sendMessage(remoteJid, content);
      } catch {}
    }
  }
}
async function handleGroupParticipantUpdate(arg, update) {
  try {
    const { id, participants, action, author } = update;
    invalidateGroupCache(id);
    if (!id.endsWith("@g.us")) {
      return;
    }
    printLog("info", "Group update: " + action + " in " + id.split("@")[0]);
    const value = await fn();
    const value2 = value === "public" || value === "groups";
    switch (action) {
      case "promote":
        if (!value2) {
          return;
        }
        (await import("../subzero/promote.js")).default?.handlePromotionEvent?.(
          arg,
          id,
          participants,
          author,
        );
        break;
      case "demote":
        if (!value2) {
          return;
        }
        (await import("../subzero/demote.js")).default?.handleDemotionEvent?.(
          arg,
          id,
          participants,
          author,
        );
        break;
      case "add": {
        const { handleJoinEvent } = await import("../subzero/welcome.js");
        ignoreRejection(handleJoinEvent(arg, id, participants));
        break;
      }
      case "remove": {
        const handleLeaveEvent = (await import("../subzero/goodbye.js")).default?.handleLeaveEvent;
        ignoreRejection(handleLeaveEvent(arg, id, participants));
        break;
      }
      default:
        printLog("warning", "Unhandled group action: " + action);
    }
  } catch (err) {
    printLog("error", "Group update error: " + err.message);
    console.error(err.stack);
  }
}
async function handleStatus(arg, arg2) {
  try {
    const { default: value } = await import("../subzero/autostatus.js");
    ignoreRejection(value.handleStatusUpdate?.(arg, arg2));
  } catch (err) {
    printLog("error", "Status handler error: " + err.message);
  }
}
async function handleCall(sock, arg) {
  try {
    const value = (await import("../subzero/anticall.js")).default;
    const value2 = value.readState
      ? await value.readState()
      : {
          enabled: false,
        };
    if (!value2.enabled) {
      return;
    }
    const set = new Set();
    for (const value3 of arg) {
      const chatId = value3.from || value3.peerJid || value3.chatId;
      if (!chatId) {
        continue;
      }
      try {
        try {
          if (typeof sock.rejectCall === "function" && value3.id) {
            await sock.rejectCall(value3.id, chatId);
          } else if (typeof sock.sendCallOfferAck === "function" && value3.id) {
            await sock.sendCallOfferAck(value3.id, chatId, "reject");
          }
        } catch (err) {
          printLog("error", "Reject call: " + err.message);
        }
        if (!set.has(chatId)) {
          set.add(chatId);
          setTimeout(() => set.delete(chatId), 60000);
          ignoreRejection(
            sock.sendMessage(chatId, {
              text: "📵 Anticall is enabled. Your call was rejected and you will be blocked.",
            }),
          );
          printLog("info", "Anticall warning sent: " + chatId.split("@")[0]);
        }
        setTimeout(() => {
          ignoreRejection(sock.updateBlockStatus(chatId, "block"));
        }, 800);
      } catch (err) {
        printLog("error", "Call handler: " + err.message);
      }
    }
  } catch (err) {
    printLog("error", "Call handler error: " + err.message);
  }
}
export { handleMessages, handleGroupParticipantUpdate, handleStatus, handleCall };
