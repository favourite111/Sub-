// Powered by Mr Frank
const fs = require("fs");
const { dataFile } = require("./paths.js");
const config = require("../config.js");
const lightweightStore = require("./lightweight_store.js");
const commandHandler = require("./commandHandler.js");
const { printMessage, printLog } = require("./print.js");
const { isBanned } = require("./isBanned.js");
const { isSudo } = require("./index.js");
const isOwner = require("./isOwner.js");
const isAdmin = require("./isAdmin.js");
const { handleAutoread } = require("../command/autoread.js");
const { handleAutotypingForMessage, showTypingAfterCommand } = require("../command/autotyping.js");
const { storeMessage, handleMessageRevocation } = require("../command/antidelete.js");
const { storeMessage: storeMessage2, handleEditedMessage } = require("../command/antiedit.js");
const { handleViewOnceMessage } = require("../command/antiviewonce.js");
const { handleAutoDownload } = require("../command/autodownload.js");
const { handleBadwordDetection } = require("./antibadword.js");
const { handleLinkDetection } = require("../command/antilink.js");
const { handleTagDetection } = require("../command/antitag.js");
const { handleMentionDetection } = require("../command/mention.js");
const { handleChatbotResponse } = require("../command/chatbot.js");
const { handleLocalBotMessage } = require("../command/localbot.js");
const { handleTicTacToeMove } = require("../command/tictactoe.js");
const { handleAutoReply } = require("../command/autoreply.js");
const { handleAntiSpam, invalidateGroupCache } = require("../command/antispam.js");
const { addCommandReaction } = require("./reactions.js");
const { writeErrorLog } = require("./logger.js");
const { channelInfo } = require("./messageConfig.js");
const { cachedCall, cacheGet, cacheSet } = require("./fastCache.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const dataFileResult = dataFile("sticker_commands.json");
function getBotModeCached() {
  return cachedCall("botMode", 5000, () => lightweightStore.getBotMode());
}
function getStealthCached() {
  return cachedCall("stealthMode", 10000, () =>
    lightweightStore.getSetting("global", "stealthMode"),
  );
}
function isBannedCached(jid) {
  return cachedCall("banned:" + jid, 30000, () => isBanned(jid));
}
function isSudoCached(jid) {
  return cachedCall("sudo:" + jid, 30000, () => isSudo(jid));
}
function isOwnerCached(senderJid, sock, chatId) {
  const cacheKey = "ownerSudo:" + senderJid;
  const cacheGetResult = cacheGet(cacheKey);
  if (cacheGetResult !== undefined) {
    return Promise.resolve(cacheGetResult);
  }
  return isOwner(senderJid, sock, chatId).then((isOwnerResult) => cacheSet(cacheKey, isOwnerResult, 30000));
}
async function getStickerCommands() {
  return cachedCall("stickerCmds", 30000, async () => {
    if (useDatabase) {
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
function ignoreRejection(promise) {
  if (promise && typeof promise.catch === "function") {
    promise.catch(() => {});
  }
}
async function handleMessages(sock, event) {
  try {
    const { messages, type } = event;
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
          const emojiList = ["❤️", "👍", "😮", "😎", "💀"];
          const picked = emojiList[Math.floor(Math.random() * emojiList.length)];
          await sock.newsletterReactMessage(chatId, newsletterServerId.toString(), picked);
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
          const stealthEnabled = await getStealthCached();
          if (!stealthEnabled?.enabled) {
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
        (contactJid) =>
          contacts[contactJid]?.lid === remoteJid ||
          contacts[contactJid]?.lid?.split(":")[0] === remoteJid.split("@")[0],
      );
      if (found?.includes("@s.whatsapp.net")) {
        remoteJid2 = found;
      }
    }
    if (chatId === "status@broadcast") {
      if (config.autoStatusReact === "true") {
        try {
          const ownJid = sock.decodeJid ? sock.decodeJid(sock.user.id) : sock.user.id;
          const emojiList = [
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
                text: emojiList[Math.floor(Math.random() * emojiList.length)],
                key: message.key,
              },
            },
            {
              statusJidList: [message.key.participant, ownJid],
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
        const buffer = Buffer.from(fileSha256).toString("base64");
        const stickerCommands = await getStickerCommands();
        if (stickerCommands[buffer]) {
          const commandText = stickerCommands[buffer].text;
          const [commandName, ...rest] = commandText.split(" ");
          let command = null;
          let usedPrefix = "";
          for (const prefix of config.prefixes) {
            command = commandHandler.getCommand((prefix + commandName).toLowerCase(), config.prefixes);
            if (command) {
              usedPrefix = prefix;
              break;
            }
          }
          if (command) {
            const [bannedResult, ownerOrSudoResult] = await Promise.all([
              isBannedCached(remoteJid2),
              isOwnerCached(remoteJid2, sock, chatId),
            ]);
            if (bannedResult) {
              return;
            }
            const isPrivileged = message.key.fromMe || ownerOrSudoResult;
            const botMode = await getBotModeCached();
            const isAllowed =
              isPrivileged ||
              botMode === "public" ||
              (botMode === "groups" && endsWithResult) ||
              (botMode === "inbox" && !endsWithResult);
            if (!isAllowed) {
              return;
            }
            if (command.ownerOnly && !message.key.fromMe && !ownerOrSudoResult) {
              const content = {
                text: "ℹ️ *Owner/sudo only!*",
                ...channelInfo,
              };
              const sendOptions = {
                quoted: message,
              };
              return sock.sendMessage(chatId, content, sendOptions);
            }
            if (command.groupOnly && !endsWithResult) {
              const content = {
                text: "ℹ️ *Groups only!*",
                ...channelInfo,
              };
              const sendOptions = {
                quoted: message,
              };
              return sock.sendMessage(chatId, content, sendOptions);
            }
            let isSenderAdmin = false;
            let isBotAdmin = false;
            if (command.adminOnly && endsWithResult) {
              const isAdminResult = await isAdmin(sock, chatId, remoteJid2);
              isSenderAdmin = isAdminResult.isSenderAdmin;
              isBotAdmin = isAdminResult.isBotAdmin;
            }
            const pollMessage = {
              key: message.key,
              message: {
                extendedTextMessage: {
                  text: usedPrefix + commandText,
                  contextInfo: message.message.stickerMessage.contextInfo || {},
                },
              },
              messageTimestamp: message.messageTimestamp,
              pushName: message.pushName,
              broadcast: message.broadcast,
            };
            const handlerContext = {
              chatId,
              senderId: remoteJid2,
              isGroup: endsWithResult,
              isSenderAdmin: isSenderAdmin,
              isBotAdmin: isBotAdmin,
              senderIsOwnerOrSudo: ownerOrSudoResult,
              isOwnerOrSudoCheck: isPrivileged,
              isOwner: isPrivileged,
              channelInfo,
              rawText: usedPrefix + commandText,
              userMessage: (usedPrefix + commandText).toLowerCase(),
              messageText: usedPrefix + commandText,
              config,
            };
            try {
              await command.handler(sock, pollMessage, rest, handlerContext);
              ignoreRejection(addCommandReaction(sock, message));
              ignoreRejection(showTypingAfterCommand(sock, chatId));
            } catch (err) {
              printLog("error", "Sticker cmd error [" + commandText + "]: " + err.message);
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
    const rawText =
      message.message?.conversation ||
      message.message?.extendedTextMessage?.text ||
      message.message?.imageMessage?.caption ||
      message.message?.videoMessage?.caption ||
      message.message?.buttonsResponseMessage?.selectedButtonId ||
      "";
    const trimmed = rawText.trim();
    const lowerText = trimmed.toLowerCase();
    const found = config.prefixes.find((prefix) => lowerText.startsWith(prefix));
    const getCommandResult = commandHandler.getCommand(lowerText, config.prefixes);
    if (/^[1-9]$/.test(lowerText) || lowerText === "surrender") {
      ignoreRejection(handleTicTacToeMove(sock, chatId, remoteJid2, lowerText));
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
        const ownerPlugin = require("../command/owner.js");
        ignoreRejection(ownerPlugin.handler?.(sock, chatId, "", {}));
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
      ignoreRejection(handleAutotypingForMessage(sock, chatId, lowerText));
      if (endsWithResult) {
        ignoreRejection(handleTagDetection(sock, chatId, message, remoteJid2));
        ignoreRejection(handleMentionDetection(sock, chatId, message));
        const botMode = await getBotModeCached();
        const isOwnerOrSudo = await isOwnerCached(remoteJid2, sock, chatId);
        const isPrivileged = message.key.fromMe || isOwnerOrSudo;
        const isAllowed =
          botMode === "public" ||
          (botMode === "groups" && endsWithResult) ||
          (botMode === "inbox" && !endsWithResult) ||
          isPrivileged;
        if (isAllowed) {
          const handleLocalBotMessageResult = await handleLocalBotMessage(
            sock,
            message,
            chatId,
            lowerText,
            remoteJid2,
            channelInfo,
          );
          if (!handleLocalBotMessageResult) {
            ignoreRejection(handleChatbotResponse(sock, chatId, message, lowerText, remoteJid2));
          }
        }
      }
      return;
    }
    const [bannedResult, ownerOrSudoResult, botModeResult] = await Promise.all([
      isBannedCached(remoteJid2),
      isOwnerCached(remoteJid2, sock, chatId),
      getBotModeCached(),
    ]);
    if (bannedResult && !lowerText.startsWith(".unban")) {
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
    const isOwnerOrSudoCheck = message.key.fromMe || ownerOrSudoResult;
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
      const handleAutoReply2 = await handleAutoReply(sock, chatId, message, lowerText);
      if (handleAutoReply2) {
        return;
      }
    }
    const isSudoUser = cacheGet("sudo:" + remoteJid2) ?? false;
    if (!endsWithResult && !message.key.fromMe && !isSudoUser) {
      try {
        const pmBlockerPlugin = require("../command/pmblocker.js");
        const pmState = await pmBlockerPlugin?.readState?.();
        if (pmState?.enabled) {
          printLog("warning", "PM blocked: " + remoteJid2.split("@")[0]);
          const content = {
            text: pmState.message || "Private messages are blocked.",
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
    if (endsWithResult && lowerText) {
      ignoreRejection(
        Promise.all([
          handleBadwordDetection(sock, chatId, message, lowerText, remoteJid2),
          handleLinkDetection(sock, chatId, message, lowerText, remoteJid2),
        ]),
      );
    }
    if (endsWithResult && !message.key.fromMe && !ownerOrSudoResult) {
      const handleAntiSpam2 = await handleAntiSpam(sock, chatId, message, remoteJid2, ownerOrSudoResult);
      if (handleAntiSpam2) {
        return;
      }
    }
    if (!getCommandResult) {
      if (endsWithResult) {
        ignoreRejection(handleTagDetection(sock, chatId, message, remoteJid2));
        ignoreRejection(handleMentionDetection(sock, chatId, message));
        const isAllowed =
          botModeResult === "public" ||
          (botModeResult === "groups" && endsWithResult) ||
          (botModeResult === "inbox" && !endsWithResult) ||
          isOwnerOrSudoCheck;
        if (isAllowed) {
          const handleLocalBotMessageResult = await handleLocalBotMessage(
            sock,
            message,
            chatId,
            lowerText,
            remoteJid2,
            channelInfo,
          );
          if (!handleLocalBotMessageResult) {
            ignoreRejection(handleChatbotResponse(sock, chatId, message, lowerText, remoteJid2));
          }
        }
      }
      return;
    }
    const isAllowedByMode =
      isOwnerOrSudoCheck ||
      botModeResult === "public" ||
      (botModeResult !== "private" &&
        botModeResult !== "self" &&
        ((botModeResult === "groups" && endsWithResult) || (botModeResult === "inbox" && !endsWithResult)));
    if (!isAllowedByMode) {
      return;
    }
    let args;
    if (found) {
      args = trimmed.slice(found.length).trim().split(/\s+/).slice(1);
    } else {
      args = trimmed.trim().split(/\s+/).slice(1);
    }
    if (getCommandResult.strictOwnerOnly) {
      const { isOwnerOnly } = require("./isOwner.js");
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
    if (getCommandResult.ownerOnly && !message.key.fromMe && !ownerOrSudoResult) {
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
    let isSenderAdmin = false;
    let isBotAdmin = false;
    if (getCommandResult.adminOnly && endsWithResult) {
      const isAdminResult = await isAdmin(sock, chatId, remoteJid2);
      isSenderAdmin = isAdminResult.isSenderAdmin;
      isBotAdmin = isAdminResult.isBotAdmin;
      if (!isBotAdmin) {
        const content = {
          text: "ℹ️ *Please make the bot an admin to use this command.*",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        return sock.sendMessage(chatId, content, sendOptions);
      }
      if (!isSenderAdmin && !message.key.fromMe && !ownerOrSudoResult) {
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
    const handlerContext = {
      chatId,
      senderId: remoteJid2,
      isGroup: endsWithResult,
      isSenderAdmin: isSenderAdmin,
      isBotAdmin: isBotAdmin,
      senderIsOwnerOrSudo: ownerOrSudoResult,
      isOwnerOrSudoCheck: isOwnerOrSudoCheck,
      isOwner: isOwnerOrSudoCheck,
      channelInfo,
      rawText: rawText,
      userMessage: lowerText,
      messageText: trimmed,
      config,
    };
    const context = handlerContext;
    try {
      await getCommandResult.handler(sock, message, args, context);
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
    const remoteJid = event.messages?.[0]?.key?.remoteJid;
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
async function handleGroupParticipantUpdate(sock, update) {
  try {
    const { id, participants, action, author } = update;
    invalidateGroupCache(id);
    if (!id.endsWith("@g.us")) {
      return;
    }
    printLog("info", "Group update: " + action + " in " + id.split("@")[0]);
    const botMode = await getBotModeCached();
    const isEnabled = botMode === "public" || botMode === "groups";
    switch (action) {
      case "promote":
        if (!isEnabled) {
          return;
        }
        require("../command/promote.js")?.handlePromotionEvent?.(
          sock,
          id,
          participants,
          author,
        );
        break;
      case "demote":
        if (!isEnabled) {
          return;
        }
        require("../command/demote.js")?.handleDemotionEvent?.(
          sock,
          id,
          participants,
          author,
        );
        break;
      case "add": {
        const { handleJoinEvent } = require("../command/welcome.js");
        ignoreRejection(handleJoinEvent(sock, id, participants));
        break;
      }
      case "remove": {
        const handleLeaveEvent = require("../command/goodbye.js")?.handleLeaveEvent;
        ignoreRejection(handleLeaveEvent(sock, id, participants));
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
async function handleStatus(sock, event) {
  try {
    const autostatusModule = require("../command/autostatus.js");
    ignoreRejection(autostatusModule.handleStatusUpdate?.(sock, event));
  } catch (err) {
    printLog("error", "Status handler error: " + err.message);
  }
}
async function handleCall(sock, calls) {
  try {
    const anticallPlugin = require("../command/anticall.js");
    const state = anticallPlugin.readState
      ? await anticallPlugin.readState()
      : {
          enabled: false,
        };
    if (!state.enabled) {
      return;
    }
    const seen = new Set();
    for (const call of calls) {
      const chatId = call.from || call.peerJid || call.chatId;
      if (!chatId) {
        continue;
      }
      try {
        try {
          if (typeof sock.rejectCall === "function" && call.id) {
            await sock.rejectCall(call.id, chatId);
          } else if (typeof sock.sendCallOfferAck === "function" && call.id) {
            await sock.sendCallOfferAck(call.id, chatId, "reject");
          }
        } catch (err) {
          printLog("error", "Reject call: " + err.message);
        }
        if (!seen.has(chatId)) {
          seen.add(chatId);
          setTimeout(() => seen.delete(chatId), 60000);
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
module.exports.handleMessages = handleMessages;
module.exports.handleGroupParticipantUpdate = handleGroupParticipantUpdate;
module.exports.handleStatus = handleStatus;
module.exports.handleCall = handleCall;
