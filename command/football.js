// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const text = "https://api.princetechn.com/api/football";
const apiKey = "prince";
const footer = config.footer;
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
const callback2 = async (arg, arg2 = {}, arg3 = 3) => {
  for (let count = 0; count < arg3; count++) {
    try {
      const options = {
        apikey: apiKey,
        ...arg2,
      };
      const options2 = {
        params: options,
        timeout: 30000,
      };
      const { data } = await axios.get(text + "/" + arg, options2);
      if (data?.success && data?.result) {
        return data.result;
      }
      throw new Error("No data found");
    } catch (err) {
      if (count === arg3 - 1) {
        throw err;
      }
      console.log("Attempt " + (count + 1) + " failed, retrying in 3s...");
      await callback(3000);
    }
  }
  throw new Error("All attempts failed");
};
const callback3 = (arg) => {
  const value = arg.homeScore + " - " + arg.awayScore;
  if (arg.status === "Full Time") {
    return "✅ FT: " + value;
  } else if (arg.status === "Half Time") {
    return "⏸️ HT: " + value + " (HT: " + arg.halfTimeScore + ")";
  } else if (arg.status.includes("Half")) {
    return "⏱️ " + arg.status + ": " + value + " (" + arg.minute + "')";
  } else if (arg.status === "Unknown" && arg.minute !== "0") {
    return "⏱️ " + arg.minute + "' - " + value;
  } else if (arg.status === "Pen") {
    return "⚽ Penalties: " + value;
  } else if (arg.status === "Canc") {
    return "❌ Cancelled";
  } else if (arg.status === "Pst") {
    return "⏸️ Postponed";
  } else if (arg.status === "AET") {
    return "⏱️ After Extra Time: " + value;
  } else if (arg.status === "AW") {
    return "🏆 Awarded: " + value;
  } else if (arg.status === "Ssp") {
    return "⏸️ Suspended";
  } else if (arg.status === "2nd Half") {
    return "⏱️ 2nd Half (" + arg.minute + "') - " + value;
  } else if (arg.status === "1st Half") {
    return "⏱️ 1st Half (" + arg.minute + "') - " + value;
  }
  return "⏱️ " + arg.minute + "' - " + value;
};
const callback4 = (toFixed) => {
  return toFixed.toFixed(1) + "%";
};
const callback5 = (includes) => {
  if (includes.includes("Premier League") || includes.includes("EPL")) {
    return "🏴󠁧󠁢󠁥󠁮󠁧󠁿";
  }
  if (includes.includes("La Liga")) {
    return "🇪🇸";
  }
  if (includes.includes("Serie A")) {
    return "🇮🇹";
  }
  if (includes.includes("Bundesliga")) {
    return "🇩🇪";
  }
  if (includes.includes("Ligue 1")) {
    return "🇫🇷";
  }
  if (includes.includes("Eredivisie")) {
    return "🇳🇱";
  }
  if (includes.includes("Primeira Liga") || includes.includes("Liga Portugal")) {
    return "🇵🇹";
  }
  if (includes.includes("Championship")) {
    return "🏴󠁧󠁢󠁥󠁮󠁧󠁿";
  }
  if (includes.includes("A-League")) {
    return "🇦🇺";
  }
  if (includes.includes("MLS")) {
    return "🇺🇸";
  }
  if (includes.includes("Brasileiro")) {
    return "🇧🇷";
  }
  return "⚽";
};
module.exports = {
  command: "football",
  aliases: ["footy", "soccer", "fball", "fb"],
  category: "sports",
  description: "Football information, live scores, predictions, news, standings, and player search",
  usage:
    ".football <subcommand> [options]\n\nSubcommands:\n• livescore - Show live football scores\n• predictions - Match predictions\n• news - Latest football news\n• player <name> - Search for player info\n• standings <league> - League standings (epl, laliga, bundesliga)\n\nExamples:\n.football livescore\n.football player Ronaldo\n.football standings epl",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    if (args.length === 0) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "⚽ *Football Information*\n\nUsage: .football <subcommand> [options]\n\n*Subcommands:*\n• `livescore` - Show live football scores\n• `predictions` - Match predictions\n• `news` - Latest football news\n• `player <name>` - Search for player info\n• `standings <league>` - League standings (epl, laliga, bundesliga)\n\n*Examples:*\n.football livescore\n.football player Ronaldo\n.football standings epl\n\n" +
            ("> " + footer),
        },
        sendOptions,
      );
    }
    const lower = args[0].toLowerCase();
    const trimmed = args.slice(1).join(" ").trim();
    try {
      const content = {
        text: "⚽",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      switch (lower) {
        case "livescore":
        case "live":
        case "scores": {
          const callback2Result = await callback2("livescore");
          const options2 = {};
          callback2Result.matches.slice(0, 100).forEach((entry) => {
            if (!options2[entry.league]) {
              options2[entry.league] = [];
            }
            options2[entry.league].push(entry);
          });
          let text3 = "⚽ *Live Football Scores*\n\n";
          text3 += "📊 *Total Matches:* " + callback2Result.totalMatches + "\n";
          text3 += "📅 *Date:* " + new Date().toLocaleDateString() + "\n\n";
          const sliceResult = Object.keys(options2).slice(0, 10);
          for (const value of sliceResult) {
            const sliceResult2 = options2[value].slice(0, 5);
            const callback5Result = callback5(value);
            text3 += callback5Result + " *" + value + "*\n";
            for (const value2 of sliceResult2) {
              const callback3Result = callback3(value2);
              text3 += "└ " + value2.homeTeam + " vs " + value2.awayTeam + "\n";
              text3 += "  " + callback3Result + "\n";
            }
            if (options2[value].length > 5) {
              text3 += "  ... and " + (options2[value].length - 5) + " more matches\n";
            }
            text3 += "\n";
          }
          if (Object.keys(options2).length > 10) {
            text3 += "... and " + (Object.keys(options2).length - 10) + " more leagues\n\n";
          }
          text3 += "> " + footer;
          const content2 = {
            text: text3,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, content2, sendOptions);
          break;
        }
        case "predictions":
        case "prediction":
        case "pred": {
          const callback2Result = await callback2("predictions");
          let text3 = "🔮 *Match Predictions*\n\n";
          text3 += "📅 *Date:* " + new Date().toLocaleDateString() + "\n\n";
          callback2Result.slice(0, 15).forEach((entry, entry2) => {
            const value = entry.result
              ? entry.result.includes("draw")
                ? "🤝"
                : entry.result.includes("won")
                  ? "✅"
                  : "⚽"
              : "⏳";
            text3 += entry2 + 1 + ". " + value + " *" + entry.match + "*\n";
            text3 += "   🏆 *League:* " + entry.league + "\n";
            text3 += "   ⏱️ *Time:* " + entry.time + "\n";
            if (entry.result) {
              text3 += "   📋 *Result:* " + entry.result + "\n";
            }
            text3 +=
              "   📊 *Full Time:* 🏠 " +
              callback4(entry.predictions.fulltime.home) +
              " | " +
              ("🤝 " + callback4(entry.predictions.fulltime.draw) + " | ") +
              ("✈️ " + callback4(entry.predictions.fulltime.away) + "\n");
            text3 +=
              "   ⚽ *Over 2.5:* " +
              callback4(entry.predictions.over_2_5.yes) +
              " " +
              ("(No: " + callback4(entry.predictions.over_2_5.no) + ")\n");
            text3 +=
              "   🔄 *Both to Score:* " + callback4(entry.predictions.bothTeamToScore.yes) + "\n";
            if (entry.predictions.value_bets > 0) {
              text3 += "   💰 *Value Bets:* " + entry.predictions.value_bets + "\n";
            }
            text3 += "\n";
          });
          if (callback2Result.length > 15) {
            text3 += "... and " + (callback2Result.length - 15) + " more predictions\n\n";
          }
          text3 += "> " + footer;
          const content2 = {
            text: text3,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, content2, sendOptions);
          break;
        }
        case "news":
        case "headlines": {
          const callback2Result = await callback2("news");
          const items = callback2Result.data.items;
          let text3 = "📰 *Latest Football News*\n\n";
          items.slice(0, 10).forEach((entry, entry2) => {
            const value = new Date(parseInt(entry.createdAt)).toLocaleString();
            text3 += entry2 + 1 + ". *" + entry.title + "*\n";
            text3 +=
              "   📝 " +
              entry.summary.substring(0, 100) +
              (entry.summary.length > 100 ? "..." : "") +
              "\n";
            text3 += "   🕐 " + value + "\n";
            if (entry.cover?.url) {
              text3 += "   🖼️ [Image](" + entry.cover.url + ")\n";
            }
            text3 += "\n";
          });
          if (items.length > 10) {
            text3 += "... and " + (items.length - 10) + " more news items\n\n";
          }
          text3 += "> " + footer;
          const content2 = {
            text: text3,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, content2, sendOptions);
          if (items[0]?.cover?.url) {
            const options2 = {
              url: items[0].cover.url,
            };
            const options3 = {
              image: options2,
              caption: "📰 *" + items[0].title + "*\n\n" + items[0].summary + "\n\n> " + footer,
            };
            await sock.sendMessage(chatId, options3);
          }
          break;
        }
        case "player":
        case "players":
        case "p": {
          if (!trimmed) {
            const content2 = {
              text: "❌",
              key: msg.key,
            };
            const options2 = {
              react: content2,
            };
            await sock.sendMessage(chatId, options2);
            const sendOptions = {
              quoted: msg,
            };
            return sock.sendMessage(
              chatId,
              {
                text: "❌ Please provide a player name to search.\n\nExample: .football player Ronaldo",
              },
              sendOptions,
            );
          }
          const options2 = {
            name: trimmed,
          };
          const callback2Result = await callback2("player-search", options2);
          if (!callback2Result || callback2Result.length === 0) {
            const content2 = {
              text: "❌",
              key: msg.key,
            };
            const options3 = {
              react: content2,
            };
            await sock.sendMessage(chatId, options3);
            const content3 = {
              text: '❌ No players found for "' + trimmed + '".',
            };
            const sendOptions = {
              quoted: msg,
            };
            return sock.sendMessage(chatId, content3, sendOptions);
          }
          let text3 = '👤 *Player Search Results for "' + trimmed + '"*\n\n';
          callback2Result.slice(0, 5).forEach((entry, entry2) => {
            const value = entry.birthDate
              ? Math.floor(
                  (new Date().getTime() - new Date(entry.birthDate).getTime()) / 31557600000,
                )
              : "N/A";
            text3 += entry2 + 1 + ". *" + entry.name + "*\n";
            text3 += "   🏟️ *Team:* " + entry.team + "\n";
            text3 += "   🌍 *Nationality:* " + entry.nationality + "\n";
            text3 += "   🎂 *Born:* " + (entry.birthDate || "N/A") + " (" + value + " years)\n";
            text3 += "   📍 *Position:* " + (entry.position || "N/A") + "\n";
            if (entry.cutout) {
              text3 += "   🖼️ [Photo](" + entry.cutout + ")\n";
            }
            text3 += "\n";
          });
          if (callback2Result.length > 5) {
            text3 += "... and " + (callback2Result.length - 5) + " more players\n\n";
          }
          text3 += "> " + footer;
          const content2 = {
            text: text3,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, content2, sendOptions);
          if (callback2Result[0]?.cutout) {
            const options3 = {
              url: callback2Result[0].cutout,
            };
            const options4 = {
              image: options3,
              caption:
                "👤 *" +
                callback2Result[0].name +
                "*\n" +
                callback2Result[0].team +
                " | " +
                callback2Result[0].position +
                "\n\n> " +
                footer,
            };
            await sock.sendMessage(chatId, options4);
          }
          break;
        }
        case "standings":
        case "table":
        case "stand":
        case "s": {
          if (!trimmed) {
            const content2 = {
              text: "❌",
              key: msg.key,
            };
            const options2 = {
              react: content2,
            };
            await sock.sendMessage(chatId, options2);
            const sendOptions = {
              quoted: msg,
            };
            return sock.sendMessage(
              chatId,
              {
                text: "❌ Please specify a league.\n\nOptions: epl, laliga, bundesliga\n\nExample: .football standings epl",
              },
              sendOptions,
            );
          }
          let text3 = "";
          let text4 = "";
          if (
            trimmed.includes("epl") ||
            trimmed.includes("premier") ||
            trimmed.includes("england")
          ) {
            text3 = "epl/standings";
            text4 = "Premier League";
          } else if (
            trimmed.includes("laliga") ||
            trimmed.includes("la liga") ||
            trimmed.includes("spain")
          ) {
            text3 = "laliga/standings";
            text4 = "La Liga";
          } else if (trimmed.includes("bundesliga") || trimmed.includes("germany")) {
            text3 = "bundesliga/standings";
            text4 = "Bundesliga";
          } else {
            const content2 = {
              text: "❌",
              key: msg.key,
            };
            const options2 = {
              react: content2,
            };
            await sock.sendMessage(chatId, options2);
            const sendOptions = {
              quoted: msg,
            };
            return sock.sendMessage(
              chatId,
              {
                text: "❌ Unknown league. Options: epl, laliga, bundesliga",
              },
              sendOptions,
            );
          }
          const callback2Result = await callback2(text3);
          let text5 = "🏆 *" + callback2Result.competition + " Standings*\n\n";
          text5 += "┌─ Pos  Team                       P   W   D   L  GD   Pts\n";
          callback2Result.standings.slice(0, 10).forEach((entry) => {
            const padStartResult = entry.position.toString().padStart(2, " ");
            const value =
              entry.team.length > 20
                ? entry.team.substring(0, 18) + ".."
                : entry.team.padEnd(22, " ");
            const padStartResult2 = entry.played.toString().padStart(2, " ");
            const padStartResult3 = entry.won.toString().padStart(2, " ");
            const padStartResult4 = entry.draw.toString().padStart(2, " ");
            const padStartResult5 = entry.lost.toString().padStart(2, " ");
            const padStartResult6 = entry.goalDifference.toString().padStart(3, " ");
            const padStartResult7 = entry.points.toString().padStart(3, " ");
            const value2 =
              entry.position === 1
                ? "🥇"
                : entry.position === 2
                  ? "🥈"
                  : entry.position === 3
                    ? "🥉"
                    : "  ";
            text5 +=
              value2 +
              " " +
              padStartResult +
              "  " +
              value +
              " " +
              padStartResult2 +
              "  " +
              padStartResult3 +
              "  " +
              padStartResult4 +
              "  " +
              padStartResult5 +
              "  " +
              padStartResult6 +
              "  " +
              padStartResult7 +
              "\n";
          });
          text5 += "\n*Top 3: Champions League*\n";
          text5 += "*4th: Europa League*\n";
          text5 += "*18th-20th: Relegation*\n\n";
          text5 += "> " + footer;
          const content2 = {
            text: text5,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, content2, sendOptions);
          break;
        }
        case "help":
        case "h":
        case "-h":
        case "--help": {
          const sendOptions = {
            quoted: msg,
          };
          return sock.sendMessage(
            chatId,
            {
              text:
                "⚽ *Football Command Help*\n\n*Usage:* .football <subcommand> [options]\n\n*Subcommands:*\n• `livescore` - Show live football scores\n• `predictions` - Match predictions\n• `news` - Latest football news\n• `player <name>` - Search for player info\n• `standings <league>` - League standings\n   └ Leagues: epl, laliga, bundesliga\n\n*Examples:*\n.football livescore\n.football player Messi\n.football standings epl\n.football news\n\n" +
                ("> " + footer),
            },
            sendOptions,
          );
        }
        default:
          const content2 = {
            text: "❌",
            key: msg.key,
          };
          const options2 = {
            react: content2,
          };
          await sock.sendMessage(chatId, options2);
          const content3 = {
            text:
              '❌ Unknown subcommand: "' + lower + '". Use .football help for available commands.',
          };
          const sendOptions = {
            quoted: msg,
          };
          return sock.sendMessage(chatId, content3, sendOptions);
      }
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
    } catch (err) {
      console.error("Football plugin error:", err.message);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const value = err.message.includes("timedout")
        ? "Request timeout. Please try again."
        : err.message === "No data found"
          ? "No data found for your request."
          : "Failed to fetch football data: " + err.message;
      const content2 = {
        text: "❌ " + value + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    }
  },
};
