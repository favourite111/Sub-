// Powered by Mr Frank
import { fileURLToPath, pathToFileURL } from "url";
import { dirname } from "path";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import fs from "fs";
import path from "path";
class CommandHandler {
  constructor() {
    this.commands = new Map();
    this.aliases = new Map();
    this.categories = new Map();
    this.stats = new Map();
    this.cooldowns = new Map();
    this.disabledCommands = new Set();
    this.prefixlessCommands = new Map();
    this.watchPlugins();
  }
  async watchPlugins() {
    const joinedPath = path.join(process.cwd(), "subzero");
    if (!fs.existsSync(joinedPath)) {
      return;
    }
    fs.watch(joinedPath, async (arg, endsWith) => {
      if (endsWith && endsWith.endsWith(".js")) {
        const joinedPath2 = path.join(joinedPath, endsWith);
        try {
          if (fs.existsSync(joinedPath2)) {
            const value =
              (await import(pathToFileURL(joinedPath2).href)).default ||
              (await import(pathToFileURL(joinedPath2).href));
            const value2 = Array.isArray(value) ? value : [value];
            let count = 0;
            for (const value3 of value2) {
              if (value3 && value3.command) {
                this.registerCommand(value3);
                if (value3.isPrefixless === true) {
                  const lower = value3.command.toLowerCase();
                  this.prefixlessCommands.set(lower, lower);
                  if (value3.aliases && Array.isArray(value3.aliases)) {
                    value3.aliases.forEach((entry) => {
                      this.prefixlessCommands.set(entry.toLowerCase(), lower);
                    });
                  }
                }
                count++;
              }
            }
            if (count > 0) {
              console.log("[WATCHER] Hot-reloaded: " + endsWith + " (" + count + " command(s))");
            }
          }
        } catch (err) {
          console.error("[WATCHER] Error reloading " + endsWith + ":", err.message);
        }
      }
    });
  }
  async loadCommands() {
    const joinedPath = path.join(process.cwd(), "subzero");
    const filtered = fs.readdirSync(joinedPath).filter((item) => item.endsWith(".js"));
    for (const value of filtered) {
      try {
        const joinedPath2 = path.join(joinedPath, value);
        const value2 =
          (await import(pathToFileURL(joinedPath2).href)).default ||
          (await import(pathToFileURL(joinedPath2).href));
        const value3 = Array.isArray(value2) ? value2 : [value2];
        for (const value4 of value3) {
          if (value4 && value4.command) {
            this.registerCommand(value4);
            if (value4.isPrefixless === true) {
              const lower = value4.command.toLowerCase();
              this.prefixlessCommands.set(lower, lower);
              if (value4.aliases && Array.isArray(value4.aliases)) {
                value4.aliases.forEach((entry) => {
                  this.prefixlessCommands.set(entry.toLowerCase(), lower);
                });
              }
            }
          }
        }
      } catch (err) {
        console.error("Error loading " + value + ":", err.message);
      }
    }
  }
  registerCommand(extra) {
    const { command, aliases = [], category = "misc", handler } = extra;
    if (!command || typeof handler !== "function") {
      console.error(
        "[SKIP] Plugin at " +
          (command || "unknown") +
          " is missing a valid command name or handler function.",
      );
      return;
    }
    const lower = command.toLowerCase();
    if (this.commands.has(lower)) {
      console.warn(
        '[REPLACED] Command "' + lower + '" was already registered and has been overwritten.',
      );
    }
    this.stats.set(lower, {
      calls: 0,
      errors: 0,
      totalTime: 0x0n,
      avgMs: 0,
    });
    const callback = async (sock, key, ...arg) => {
      const cached = this.stats.get(lower);
      if (this.disabledCommands.has(lower)) {
        const content = {
          text: "🚫 The command *" + lower + "* is currently disabled.",
        };
        return await sock.sendMessage(key.key.remoteJid, content, {
          quoted: key,
        });
      }
      const remoteJid = key.key.participant || key.key.remoteJid;
      const now = Date.now();
      const value = remoteJid + "_" + lower;
      if (this.cooldowns.has(value)) {
        const value2 = this.cooldowns.get(value) + (extra.cooldown || 3000);
        if (now < value2) {
          return;
        }
      }
      this.cooldowns.set(value, now);
      const bigintResult = process.hrtime.bigint();
      try {
        cached.calls++;
        return await handler(sock, key, ...arg);
      } catch (err) {
        cached.errors++;
        throw err;
      } finally {
        const bigintResult2 = process.hrtime.bigint();
        cached.totalTime += bigintResult2 - bigintResult;
        cached.avgMs = Number(cached.totalTime / BigInt(cached.calls || 1)) / 1000000;
      }
    };
    this.commands.set(lower, {
      ...extra,
      command,
      handler: callback,
      category: category.toLowerCase(),
      aliases,
    });
    for (const toLowerCase of aliases) {
      this.aliases.set(toLowerCase.toLowerCase(), lower);
    }
    if (!this.categories.has(category.toLowerCase())) {
      this.categories.set(category.toLowerCase(), []);
    }
    if (!this.categories.get(category.toLowerCase()).includes(command)) {
      this.categories.get(category.toLowerCase()).push(command);
    }
  }
  toggleCommand(toLowerCase) {
    const lower = toLowerCase.toLowerCase();
    if (this.disabledCommands.has(lower)) {
      this.disabledCommands.delete(lower);
      return "enabled";
    } else {
      this.disabledCommands.add(lower);
      return "disabled";
    }
  }
  _levenshtein(length, length2) {
    const items = [];
    for (let count = 0; count <= length.length; count++) {
      items[count] = [count];
    }
    for (let count = 0; count <= length2.length; count++) {
      items[0][count] = count;
    }
    for (let count = 1; count <= length.length; count++) {
      for (let count2 = 1; count2 <= length2.length; count2++) {
        items[count][count2] = Math.min(
          items[count - 1][count2] + 1,
          items[count][count2 - 1] + 1,
          items[count - 1][count2 - 1] + (length[count - 1] === length2[count2 - 1] ? 0 : 1),
        );
      }
    }
    return items[length.length][length2.length];
  }
  findSuggestion(arg) {
    const items = [...this.commands.keys(), ...this.aliases.keys()];
    let result = null;
    let count = 3;
    for (const value of items) {
      const value2 = this._levenshtein(arg, value);
      if (value2 < count) {
        count = value2;
        result = value;
      }
    }
    return result;
  }
  getDiagnostics() {
    return Array.from(this.stats.entries())
      .map(([key, value]) => ({
        command: key,
        usage: value.calls,
        errors: value.errors,
        average_speed: value.avgMs.toFixed(3) + "ms",
        status: this.disabledCommands.has(key) ? "OFF" : "ON",
      }))
      .sort((item, item2) => item2.usage - item.usage);
  }
  resetStats() {
    this.stats.clear();
    this.cooldowns.clear();
    for (const value of this.commands.keys()) {
      this.stats.set(value, {
        calls: 0,
        errors: 0,
        totalTime: 0x0n,
        avgMs: 0,
      });
    }
  }
  async reloadCommands() {
    this.commands.clear();
    this.aliases.clear();
    this.categories.clear();
    this.stats.clear();
    this.cooldowns.clear();
    this.disabledCommands.clear();
    this.prefixlessCommands.clear();
    await this.loadCommands();
  }
  getCommand(arg, find) {
    const found = find.find((item) => arg.startsWith(item));
    const lower = arg.trim().split(" ")[0].toLowerCase();
    if (!found) {
      if (this.prefixlessCommands.has(lower)) {
        const cached = this.prefixlessCommands.get(lower);
        return this.commands.get(cached);
      }
      return null;
    }
    const lower2 = arg.slice(found.length).trim().split(" ")[0].toLowerCase();
    if (this.commands.has(lower2)) {
      return this.commands.get(lower2);
    }
    if (this.aliases.has(lower2)) {
      const cached = this.aliases.get(lower2);
      return this.commands.get(cached);
    }
    const findSuggestionResult = this.findSuggestion(lower2);
    if (findSuggestionResult) {
      return {
        command: findSuggestionResult,
        handler: async (sock, key) => {
          const chatId = key.key.remoteJid;
          const content = {
            text: "❓ Did you mean *" + found + findSuggestionResult + "*?",
          };
          const sendOptions = {
            quoted: key,
          };
          await sock.sendMessage(chatId, content, sendOptions);
        },
      };
    }
    return null;
  }
  getCommandsByCategory(toLowerCase) {
    return this.categories.get(toLowerCase.toLowerCase()) || [];
  }
}
export default new CommandHandler();
