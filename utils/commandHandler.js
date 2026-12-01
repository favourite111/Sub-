// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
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
    const dirPath = path.join(process.cwd(), "command");
    if (!fs.existsSync(dirPath)) {
      return;
    }
    fs.watch(dirPath, async (eventType, fileName) => {
      if (fileName && fileName.endsWith(".js")) {
        const pluginPath = path.join(dirPath, fileName);
        try {
          if (fs.existsSync(pluginPath)) {
            const pluginModule = require(pluginPath);
            const plugins = Array.isArray(pluginModule) ? pluginModule : [pluginModule];
            let count = 0;
            for (const plugin of plugins) {
              if (plugin && plugin.command) {
                this.registerCommand(plugin);
                if (plugin.isPrefixless === true) {
                  const commandName = plugin.command.toLowerCase();
                  this.prefixlessCommands.set(commandName, commandName);
                  if (plugin.aliases && Array.isArray(plugin.aliases)) {
                    plugin.aliases.forEach((alias) => {
                      this.prefixlessCommands.set(alias.toLowerCase(), commandName);
                    });
                  }
                }
                count++;
              }
            }
            if (count > 0) {
              console.log("[WATCHER] Hot-reloaded: " + fileName + " (" + count + " command(s))");
            }
          }
        } catch (err) {
          console.error("[WATCHER] Error reloading " + fileName + ":", err.message);
        }
      }
    });
  }
  async loadCommands() {
    const dirPath = path.join(process.cwd(), "command");
    const filtered = fs.readdirSync(dirPath).filter((senderId) => senderId.endsWith(".js"));
    for (const fileName of filtered) {
      try {
        const pluginPath = path.join(dirPath, fileName);
        const pluginModule = require(pluginPath);
        const plugins = Array.isArray(pluginModule) ? pluginModule : [pluginModule];
        for (const plugin of plugins) {
          if (plugin && plugin.command) {
            this.registerCommand(plugin);
            if (plugin.isPrefixless === true) {
              const commandName = plugin.command.toLowerCase();
              this.prefixlessCommands.set(commandName, commandName);
              if (plugin.aliases && Array.isArray(plugin.aliases)) {
                plugin.aliases.forEach((alias) => {
                  this.prefixlessCommands.set(alias.toLowerCase(), commandName);
                });
              }
            }
          }
        }
      } catch (err) {
        console.error("Error loading " + fileName + ":", err.message);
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
    const commandName = command.toLowerCase();
    if (this.commands.has(commandName)) {
      console.warn(
        '[REPLACED] Command "' + commandName + '" was already registered and has been overwritten.',
      );
    }
    this.stats.set(commandName, {
      calls: 0,
      errors: 0,
      totalTime: 0x0n,
      avgMs: 0,
    });
    const sentMessage = async (sock, msg, ...args) => {
      const cached = this.stats.get(commandName);
      if (this.disabledCommands.has(commandName)) {
        const content = {
          text: "🚫 The command *" + commandName + "* is currently disabled.",
        };
        return await sock.sendMessage(msg.key.remoteJid, content, {
          quoted: msg,
        });
      }
      const remoteJid = msg.key.participant || msg.key.remoteJid;
      const now = Date.now();
      const cooldownKey = remoteJid + "_" + commandName;
      if (this.cooldowns.has(cooldownKey)) {
        const cooldownUntil = this.cooldowns.get(cooldownKey) + (extra.cooldown || 3000);
        if (now < cooldownUntil) {
          return;
        }
      }
      this.cooldowns.set(cooldownKey, now);
      const startTime = process.hrtime.bigint();
      try {
        cached.calls++;
        return await handler(sock, msg, ...args);
      } catch (err) {
        cached.errors++;
        throw err;
      } finally {
        const endTime = process.hrtime.bigint();
        cached.totalTime += endTime - startTime;
        cached.avgMs = Number(cached.totalTime / BigInt(cached.calls || 1)) / 1000000;
      }
    };
    this.commands.set(commandName, {
      ...extra,
      command,
      handler: sentMessage,
      category: category.toLowerCase(),
      aliases,
    });
    for (const toLowerCase of aliases) {
      this.aliases.set(toLowerCase.toLowerCase(), commandName);
    }
    if (!this.categories.has(category.toLowerCase())) {
      this.categories.set(category.toLowerCase(), []);
    }
    if (!this.categories.get(category.toLowerCase()).includes(command)) {
      this.categories.get(category.toLowerCase()).push(command);
    }
  }
  toggleCommand(toLowerCase) {
    const commandName = toLowerCase.toLowerCase();
    if (this.disabledCommands.has(commandName)) {
      this.disabledCommands.delete(commandName);
      return "enabled";
    } else {
      this.disabledCommands.add(commandName);
      return "disabled";
    }
  }
  _levenshtein(a, b) {
    const matrix = [];
    for (let count = 0; count <= a.length; count++) {
      matrix[count] = [count];
    }
    for (let count = 0; count <= b.length; count++) {
      matrix[0][count] = count;
    }
    for (let count = 1; count <= a.length; count++) {
      for (let count2 = 1; count2 <= b.length; count2++) {
        matrix[count][count2] = Math.min(
          matrix[count - 1][count2] + 1,
          matrix[count][count2 - 1] + 1,
          matrix[count - 1][count2 - 1] + (a[count - 1] === b[count2 - 1] ? 0 : 1),
        );
      }
    }
    return matrix[a.length][b.length];
  }
  findSuggestion(input) {
    const candidates = [...this.commands.keys(), ...this.aliases.keys()];
    let best = null;
    let count = 3;
    for (const candidate of candidates) {
      const distance = this._levenshtein(input, candidate);
      if (distance < count) {
        count = distance;
        best = candidate;
      }
    }
    return best;
  }
  getDiagnostics() {
    return Array.from(this.stats.entries())
      .map(([commandName, stats]) => ({
        command: commandName,
        usage: stats.calls,
        errors: stats.errors,
        average_speed: stats.avgMs.toFixed(3) + "ms",
        status: this.disabledCommands.has(commandName) ? "OFF" : "ON",
      }))
      .sort((a, b) => b.usage - a.usage);
  }
  resetStats() {
    this.stats.clear();
    this.cooldowns.clear();
    for (const commandName of this.commands.keys()) {
      this.stats.set(commandName, {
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
  getCommand(input, find) {
    const found = find.find((prefix) => input.startsWith(prefix));
    const lowerText = input.trim().split(" ")[0].toLowerCase();
    if (!found) {
      if (this.prefixlessCommands.has(lowerText)) {
        const cached = this.prefixlessCommands.get(lowerText);
        return this.commands.get(cached);
      }
      return null;
    }
    const commandName = input.slice(found.length).trim().split(" ")[0].toLowerCase();
    if (this.commands.has(commandName)) {
      return this.commands.get(commandName);
    }
    if (this.aliases.has(commandName)) {
      const cached = this.aliases.get(commandName);
      return this.commands.get(cached);
    }
    const suggestion = this.findSuggestion(commandName);
    if (suggestion) {
      return {
        command: suggestion,
        handler: async (sock, msg) => {
          const chatId = msg.key.remoteJid;
          const content = {
            text: "❓ Did you mean *" + found + suggestion + "*?",
          };
          const sendOptions = {
            quoted: msg,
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
module.exports = new CommandHandler();
