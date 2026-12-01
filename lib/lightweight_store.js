// Powered by Mr Frank
import { createRequire } from "module";
const createRequireResult = createRequire(import.meta.url);
import fs from "fs";
import path from "path";
import zlib from "zlib";
let value = null;
try {
  const createRequireResultResult = createRequireResult("./print");
  value = createRequireResultResult.printLog;
} catch (err) {
  value = (toUpperCase, arg) => console.log("[" + toUpperCase.toUpperCase() + "] " + arg);
}
const text = "./data/baileys_store.json";
const text2 = "./data/messageCount.json";
(function f() {
  const DATABASE_URL = process.env.DATABASE_URL;
  if (!DATABASE_URL) {
    return;
  }
  if (/^mongodb(\+srv)?:\/\//i.test(DATABASE_URL)) {
    if (!process.env.MONGO_URL) {
      process.env.MONGO_URL = DATABASE_URL;
    }
  } else if (/^postgres(ql)?:\/\//i.test(DATABASE_URL)) {
    if (!process.env.POSTGRES_URL) {
      process.env.POSTGRES_URL = DATABASE_URL;
    }
  } else if (/^mysql2?:\/\//i.test(DATABASE_URL)) {
    if (!process.env.MYSQL_URL) {
      process.env.MYSQL_URL = DATABASE_URL;
    }
  }
})();
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const options = {
  memory: 20,
  sqlite: 70,
  mongo: Infinity,
  postgres: Infinity,
  mysql: Infinity,
};
const options2 = options;
let count = 20;
try {
  const createRequireResultResult = createRequireResult("../config.js");
  if (
    createRequireResultResult.maxStoreMessages &&
    typeof createRequireResultResult.maxStoreMessages === "number"
  ) {
    count = createRequireResultResult.maxStoreMessages;
  }
} catch (err) {}
const count2 = 2592000000;
const count3 = 3600000;
const callback = (arg) => {
  try {
    return zlib.deflateSync(JSON.stringify(arg));
  } catch (err) {
    console.error("[STORE] Compression error:", err.message);
    return Buffer.from(JSON.stringify(arg));
  }
};
const callback2 = (toString) => {
  try {
    return JSON.parse(zlib.inflateSync(toString));
  } catch (err) {
    console.error("[STORE] Decompression error:", err.message);
    try {
      return JSON.parse(toString.toString());
    } catch (err2) {
      return null;
    }
  }
};
function fn(arg) {
  const pollMessage = {
    key: arg.key,
    message: arg.message,
    messageTimestamp: arg.messageTimestamp,
    participant: arg.participant,
    pushName: arg.pushName,
    broadcast: arg.broadcast,
  };
  return pollMessage;
}
let text3 = "memory";
const options3 = {};
let value2 = null;
let memory = options2.memory;
if (MONGO_URL) {
  try {
    const createRequireResultResult = createRequireResult("mongoose");
    const options4 = {
      type: String,
      index: true,
    };
    const options5 = {
      type: String,
      unique: true,
    };
    const options6 = {
      type: Number,
      index: true,
    };
    const options7 = {
      jid: options4,
      id: options5,
      data: Buffer,
      ts: options6,
    };
    const value3 = new createRequireResultResult.Schema(options7);
    const options8 = {
      type: String,
      required: true,
    };
    const options9 = {
      type: String,
      required: true,
    };
    const options10 = {
      type: Number,
      default: 0,
    };
    const options11 = {
      chatId: options8,
      userId: options9,
      count: options10,
    };
    const value4 = new createRequireResultResult.Schema(options11);
    value4.index(
      {
        chatId: 1,
        userId: 1,
      },
      {
        unique: true,
      },
    );
    const options12 = {
      type: String,
      unique: true,
      required: true,
    };
    const options13 = {
      type: String,
      required: true,
    };
    const options14 = {
      key: options12,
      value: options13,
    };
    const value5 = new createRequireResultResult.Schema(options14);
    const options15 = {
      type: String,
      unique: true,
      required: true,
    };
    const options16 = {
      type: String,
      default: "",
    };
    const options17 = {
      type: Number,
      default: Date.now,
    };
    const options18 = {
      jid: options15,
      name: options16,
      notify: String,
      verifiedName: String,
      ts: options17,
    };
    const value6 = new createRequireResultResult.Schema(options18);
    const options19 = {
      type: String,
      unique: true,
      required: true,
    };
    const options20 = {
      jid: options19,
      name: String,
      conversationTimestamp: Number,
      unreadCount: {},
      ts: {},
    };
    options20.unreadCount.type = Number;
    options20.unreadCount.default = 0;
    options20.ts.type = Number;
    options20.ts.default = Date.now;
    const value7 = new createRequireResultResult.Schema(options20);
    const options21 = {
      type: String,
      required: true,
    };
    const options22 = {
      type: String,
      required: true,
    };
    const options23 = {
      type: Number,
      default: Date.now,
    };
    const value8 = new createRequireResultResult.Schema({
      chatId: options21,
      key: options22,
      value: createRequireResultResult.Schema.Types.Mixed,
      ts: options23,
    });
    value8.index(
      {
        chatId: 1,
        key: 1,
      },
      {
        unique: true,
      },
    );
    createRequireResultResult
      .connect(MONGO_URL)
      .catch((arg) => console.error("[MONGO] Connection error:", arg));
    const modelResult = createRequireResultResult.model("Message", value3);
    const modelResult2 = createRequireResultResult.model("MessageCount", value4);
    const modelResult3 = createRequireResultResult.model("Metadata", value5);
    const modelResult4 = createRequireResultResult.model("Contact", value6);
    const modelResult5 = createRequireResultResult.model("Chat", value7);
    const modelResult6 = createRequireResultResult.model("Setting", value8);
    options3.mongo = {
      async save(arg, arg2, arg3) {
        try {
          const options24 = {
            jid: arg,
            id: arg2,
          };
          await modelResult.updateOne(
            options24,
            {
              data: callback(arg3),
              ts: Date.now(),
            },
            {
              upsert: true,
            },
          );
        } catch (err) {
          console.error("[MONGO] Save error:", err.message);
        }
      },
      async load(arg, arg2) {
        try {
          const options24 = {
            jid: arg,
            id: arg2,
          };
          const found = await modelResult.findOne(options24);
          if (found) {
            return callback2(found.data);
          } else {
            return null;
          }
        } catch (err) {
          console.error("[MONGO] Load error:", err.message);
          return null;
        }
      },
      async incrementCount(arg, arg2) {
        try {
          const options24 = {
            chatId: arg,
            userId: arg2,
          };
          await modelResult2.updateOne(
            options24,
            {
              $inc: {
                count: 1,
              },
            },
            {
              upsert: true,
            },
          );
        } catch (err) {
          console.error("[MONGO] Increment count error:", err.message);
        }
      },
      async getCount(arg, arg2) {
        try {
          const options24 = {
            chatId: arg,
            userId: arg2,
          };
          const found = await modelResult2.findOne(options24);
          if (found) {
            return found.count;
          } else {
            return 0;
          }
        } catch (err) {
          console.error("[MONGO] Get count error:", err.message);
          return 0;
        }
      },
      async getAllCounts() {
        try {
          const found = await modelResult2.find({});
          const options24 = {
            isPublic: true,
            messageCount: {},
          };
          found.forEach((extra) => {
            if (!options24.messageCount[extra.chatId]) {
              options24.messageCount[extra.chatId] = {};
            }
            options24.messageCount[extra.chatId][extra.userId] = extra.count;
          });
          const found2 = await modelResult3.findOne({
            key: "isPublic",
          });
          if (found2) {
            options24.isPublic = found2.value === "true";
          }
          return options24;
        } catch (err) {
          console.error("[MONGO] Get all counts error:", err.message);
          return {
            isPublic: true,
            messageCount: {},
          };
        }
      },
      async setPublicMode(toString) {
        try {
          await modelResult3.updateOne(
            {
              key: "isPublic",
            },
            {
              key: "isPublic",
              value: toString.toString(),
            },
            {
              upsert: true,
            },
          );
        } catch (err) {
          console.error("[MONGO] Set public mode error:", err.message);
        }
      },
      async setMetadata(arg, toString) {
        try {
          const options24 = {
            key: arg,
          };
          await modelResult3.updateOne(
            options24,
            {
              key: arg,
              value: toString.toString(),
            },
            {
              upsert: true,
            },
          );
        } catch (err) {
          console.error("[MONGO] Set metadata error:", err.message);
        }
      },
      async getMetadata(arg) {
        try {
          const options24 = {
            key: arg,
          };
          const found = await modelResult3.findOne(options24);
          if (found) {
            return found.value;
          } else {
            return null;
          }
        } catch (err) {
          console.error("[MONGO] Get metadata error:", err.message);
          return null;
        }
      },
      async saveContact(arg, arg2) {
        try {
          const options24 = {
            jid: arg,
          };
          await modelResult4.updateOne(
            options24,
            {
              ...arg2,
              jid: arg,
              ts: Date.now(),
            },
            {
              upsert: true,
            },
          );
        } catch (err) {
          console.error("[MONGO] Save contact error:", err.message);
        }
      },
      async getContact(arg) {
        try {
          const options24 = {
            jid: arg,
          };
          return await modelResult4.findOne(options24);
        } catch (err) {
          console.error("[MONGO] Get contact error:", err.message);
          return null;
        }
      },
      async getAllContacts() {
        try {
          const found = await modelResult4.find({});
          const options24 = {};
          found.forEach((entry) => {
            options24[entry.jid] = {
              id: entry.jid,
              name: entry.name,
              notify: entry.notify,
            };
          });
          return options24;
        } catch (err) {
          console.error("[MONGO] Get all contacts error:", err.message);
          return {};
        }
      },
      async saveChat(arg, arg2) {
        try {
          const options24 = {
            jid: arg,
          };
          await modelResult5.updateOne(
            options24,
            {
              ...arg2,
              jid: arg,
              ts: Date.now(),
            },
            {
              upsert: true,
            },
          );
        } catch (err) {
          console.error("[MONGO] Save chat error:", err.message);
        }
      },
      async getChat(arg) {
        try {
          const options24 = {
            jid: arg,
          };
          return await modelResult5.findOne(options24);
        } catch (err) {
          console.error("[MONGO] Get chat error:", err.message);
          return null;
        }
      },
      async getAllChats() {
        try {
          const found = await modelResult5.find({});
          const options24 = {};
          found.forEach((entry) => {
            options24[entry.jid] = {
              id: entry.jid,
              name: entry.name,
              conversationTimestamp: entry.conversationTimestamp,
              unreadCount: entry.unreadCount,
            };
          });
          return options24;
        } catch (err) {
          console.error("[MONGO] Get all chats error:", err.message);
          return {};
        }
      },
      async deleteChat(arg) {
        try {
          const options24 = {
            jid: arg,
          };
          await modelResult5.deleteOne(options24);
        } catch (err) {
          console.error("[MONGO] Delete chat error:", err.message);
        }
      },
      async saveSetting(arg, arg2, arg3) {
        try {
          const options24 = {
            chatId: arg,
            key: arg2,
          };
          await modelResult6.updateOne(
            options24,
            {
              chatId: arg,
              key: arg2,
              value: arg3,
              ts: Date.now(),
            },
            {
              upsert: true,
            },
          );
        } catch (err) {
          console.error("[MONGO] Save setting error:", err.message);
        }
      },
      async getSetting(arg, arg2) {
        try {
          const options24 = {
            chatId: arg,
            key: arg2,
          };
          const found = await modelResult6.findOne(options24);
          if (found) {
            return found.value;
          } else {
            return null;
          }
        } catch (err) {
          console.error("[MONGO] Get setting error:", err.message);
          return null;
        }
      },
      async getAllSettings(arg) {
        try {
          const options24 = {
            chatId: arg,
          };
          const found = await modelResult6.find(options24);
          const options25 = {};
          found.forEach((entry) => {
            options25[entry.key] = entry.value;
          });
          return options25;
        } catch (err) {
          console.error("[MONGO] Get all settings error:", err.message);
          return {};
        }
      },
      async cleanup() {
        try {
          const deleteManyResult = await modelResult.deleteMany({
            ts: {
              $lt: Date.now() - count2,
            },
          });
          if (deleteManyResult.deletedCount > 0) {
            console.log("[MONGO] Cleaned up " + deleteManyResult.deletedCount + " old messages");
          }
        } catch (err) {
          console.error("[MONGO] Cleanup error:", err.message);
        }
      },
      async close() {
        try {
          await createRequireResultResult.connection.close();
          console.log("[MONGO] Connection closed");
        } catch (err) {
          console.error("[MONGO] Close error:", err.message);
        }
      },
    };
    text3 = "mongo";
    memory = options2.mongo;
    value("store", "MongoDB enabled - Unlimited storage with persistence");
  } catch (err) {
    value("warning", "MongoDB initialization failed: " + err.message);
  }
}
if (text3 === "memory" && POSTGRES_URL) {
  try {
    const { Pool } = createRequireResult("pg");
    const options4 = {
      connectionString: POSTGRES_URL,
      ssl: {
        rejectUnauthorized: false,
      },
      max: 20,
      min: 2,
      idleTimeoutMillis: 60000,
      connectionTimeoutMillis: 10000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
    };
    const pool = new Pool(options4);
    pool.on("error", (error) => {
      value("error", "PostgreSQL pool error: " + error.message);
    });
    options3.postgres = {
      initialized: false,
      initPromise: null,
      async init() {
        if (this.initialized) {
          return;
        }
        if (this.initPromise) {
          return this.initPromise;
        }
        this.initPromise = (async () => {
          try {
            const connectResult = await pool.connect();
            try {
              await connectResult.query(
                "\n                CREATE TABLE IF NOT EXISTS messages (\n                  jid TEXT NOT NULL,\n                  id TEXT PRIMARY KEY,\n                  ts BIGINT NOT NULL,\n                  data BYTEA NOT NULL\n                )\n              ",
              );
              await connectResult.query(
                "CREATE INDEX IF NOT EXISTS idx_messages_jid ON messages(jid)",
              );
              await connectResult.query(
                "CREATE INDEX IF NOT EXISTS idx_messages_ts ON messages(ts)",
              );
              await connectResult.query(
                "\n                CREATE TABLE IF NOT EXISTS message_counts (\n                  chat_id TEXT NOT NULL,\n                  user_id TEXT NOT NULL,\n                  count INTEGER DEFAULT 0,\n                  PRIMARY KEY (chat_id, user_id)\n                )\n              ",
              );
              await connectResult.query(
                "\n                CREATE TABLE IF NOT EXISTS metadata (\n                  key TEXT PRIMARY KEY,\n                  value TEXT\n                )\n              ",
              );
              await connectResult.query(
                "\n                CREATE TABLE IF NOT EXISTS contacts (\n                  jid TEXT PRIMARY KEY,\n                  name TEXT,\n                  notify TEXT,\n                  verified_name TEXT,\n                  ts BIGINT NOT NULL\n                )\n              ",
              );
              await connectResult.query(
                "\n                CREATE TABLE IF NOT EXISTS chats (\n                  jid TEXT PRIMARY KEY,\n                  name TEXT,\n                  conversation_timestamp BIGINT,\n                  unread_count INTEGER DEFAULT 0,\n                  ts BIGINT NOT NULL\n                )\n              ",
              );
              await connectResult.query(
                "\n                CREATE TABLE IF NOT EXISTS settings (\n                  chat_id TEXT NOT NULL,\n                  key TEXT NOT NULL,\n                  value TEXT,\n                  ts BIGINT NOT NULL,\n                  PRIMARY KEY (chat_id, key)\n                )\n              ",
              );
              this.initialized = true;
              value("store", "PostgreSQL connected and tables ready");
            } finally {
              connectResult.release();
            }
          } catch (err) {
            value("error", "PostgreSQL init error: " + err.message);
            this.initPromise = null;
            throw err;
          }
        })();
        return this.initPromise;
      },
      async save(arg, arg2, arg3) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            await connectResult.query(
              "INSERT INTO messages(jid,id,ts,data) VALUES($1,$2,$3,$4)\n               ON CONFLICT (id) DO UPDATE SET data=$4, ts=$3",
              [arg, arg2, Date.now(), callback(arg3)],
            );
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Save error:", err.message);
        }
      },
      async load(arg, arg2) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            const queryResult = await connectResult.query(
              "SELECT data FROM messages WHERE jid=$1 AND id=$2",
              [arg, arg2],
            );
            if (queryResult.rows[0]) {
              return callback2(queryResult.rows[0].data);
            } else {
              return null;
            }
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Load error:", err.message);
          return null;
        }
      },
      async incrementCount(arg, arg2) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            await connectResult.query(
              "INSERT INTO message_counts(chat_id, user_id, count) VALUES($1,$2,1)\n               ON CONFLICT (chat_id, user_id) DO UPDATE SET count = message_counts.count + 1",
              [arg, arg2],
            );
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Increment count error:", err.message);
        }
      },
      async getCount(arg, arg2) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            const queryResult = await connectResult.query(
              "SELECT count FROM message_counts WHERE chat_id=$1 AND user_id=$2",
              [arg, arg2],
            );
            if (queryResult.rows[0]) {
              return queryResult.rows[0].count;
            } else {
              return 0;
            }
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Get count error:", err.message);
          return 0;
        }
      },
      async getAllCounts() {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            const queryResult = await connectResult.query(
              "SELECT chat_id, user_id, count FROM message_counts",
            );
            const options5 = {
              isPublic: true,
              messageCount: {},
            };
            queryResult.rows.forEach((entry) => {
              if (!options5.messageCount[entry.chat_id]) {
                options5.messageCount[entry.chat_id] = {};
              }
              options5.messageCount[entry.chat_id][entry.user_id] = entry.count;
            });
            const queryResult2 = await connectResult.query(
              "SELECT value FROM metadata WHERE key='isPublic'",
            );
            if (queryResult2.rows[0]) {
              options5.isPublic = queryResult2.rows[0].value === "true";
            }
            return options5;
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Get all counts error:", err.message);
          return {
            isPublic: true,
            messageCount: {},
          };
        }
      },
      async setPublicMode(toString) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            await connectResult.query(
              "INSERT INTO metadata(key, value) VALUES('isPublic', $1)\n               ON CONFLICT (key) DO UPDATE SET value=$1",
              [toString.toString()],
            );
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Set public mode error:", err.message);
        }
      },
      async setMetadata(arg, toString) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            await connectResult.query(
              "INSERT INTO metadata(key, value) VALUES($1, $2)\n               ON CONFLICT (key) DO UPDATE SET value=$2",
              [arg, toString.toString()],
            );
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Set metadata error:", err.message);
        }
      },
      async getMetadata(arg) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            const queryResult = await connectResult.query(
              "SELECT value FROM metadata WHERE key=$1",
              [arg],
            );
            if (queryResult.rows[0]) {
              return queryResult.rows[0].value;
            } else {
              return null;
            }
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Get metadata error:", err.message);
          return null;
        }
      },
      async saveContact(arg, arg2) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            await connectResult.query(
              "INSERT INTO contacts(jid, name, notify, verified_name, ts) VALUES($1, $2, $3, $4, $5)\n               ON CONFLICT (jid) DO UPDATE SET name=$2, notify=$3, verified_name=$4, ts=$5",
              [arg, arg2.name || "", arg2.notify || "", arg2.verifiedName || "", Date.now()],
            );
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Save contact error:", err.message);
        }
      },
      async getContact(arg) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            const queryResult = await connectResult.query("SELECT * FROM contacts WHERE jid=$1", [
              arg,
            ]);
            return queryResult.rows[0] || null;
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Get contact error:", err.message);
          return null;
        }
      },
      async getAllContacts() {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            const queryResult = await connectResult.query("SELECT jid, name, notify FROM contacts");
            const options5 = {};
            queryResult.rows.forEach((entry) => {
              options5[entry.jid] = {
                id: entry.jid,
                name: entry.name,
                notify: entry.notify,
              };
            });
            return options5;
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Get all contacts error:", err.message);
          return {};
        }
      },
      async saveChat(arg, arg2) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            await connectResult.query(
              "INSERT INTO chats(jid, name, conversation_timestamp, unread_count, ts) VALUES($1, $2, $3, $4, $5)\n               ON CONFLICT (jid) DO UPDATE SET name=$2, conversation_timestamp=$3, unread_count=$4, ts=$5",
              [
                arg,
                arg2.name || "",
                arg2.conversationTimestamp || 0,
                arg2.unreadCount || 0,
                Date.now(),
              ],
            );
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Save chat error:", err.message);
        }
      },
      async getChat(arg) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            const queryResult = await connectResult.query("SELECT * FROM chats WHERE jid=$1", [
              arg,
            ]);
            return queryResult.rows[0] || null;
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Get chat error:", err.message);
          return null;
        }
      },
      async getAllChats() {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            const queryResult = await connectResult.query("SELECT * FROM chats");
            const options5 = {};
            queryResult.rows.forEach((entry) => {
              options5[entry.jid] = {
                id: entry.jid,
                name: entry.name,
                conversationTimestamp: entry.conversation_timestamp,
                unreadCount: entry.unread_count,
              };
            });
            return options5;
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Get all chats error:", err.message);
          return {};
        }
      },
      async deleteChat(arg) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            await connectResult.query("DELETE FROM chats WHERE jid=$1", [arg]);
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Delete chat error:", err.message);
        }
      },
      async saveSetting(arg, arg2, arg3) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            await connectResult.query(
              "INSERT INTO settings(chat_id, key, value, ts) VALUES($1, $2, $3, $4)\n               ON CONFLICT (chat_id, key) DO UPDATE SET value=$3, ts=$4",
              [arg, arg2, JSON.stringify(arg3), Date.now()],
            );
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Save setting error:", err.message);
        }
      },
      async getSetting(arg, arg2) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            const queryResult = await connectResult.query(
              "SELECT value FROM settings WHERE chat_id=$1 AND key=$2",
              [arg, arg2],
            );
            if (queryResult.rows[0]) {
              return JSON.parse(queryResult.rows[0].value);
            } else {
              return null;
            }
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Get setting error:", err.message);
          return null;
        }
      },
      async getAllSettings(arg) {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            const queryResult = await connectResult.query(
              "SELECT key, value FROM settings WHERE chat_id=$1",
              [arg],
            );
            const options5 = {};
            queryResult.rows.forEach((entry) => {
              options5[entry.key] = JSON.parse(entry.value);
            });
            return options5;
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Get all settings error:", err.message);
          return {};
        }
      },
      async cleanup() {
        try {
          await this.init();
          const connectResult = await pool.connect();
          try {
            const queryResult = await connectResult.query("DELETE FROM messages WHERE ts < $1", [
              Date.now() - count2,
            ]);
            if (queryResult.rowCount > 0) {
              console.log("[POSTGRES] Cleaned up " + queryResult.rowCount + " old messages");
            }
          } finally {
            connectResult.release();
          }
        } catch (err) {
          console.error("[POSTGRES] Cleanup error:", err.message);
        }
      },
      async close() {
        try {
          await pool.end();
          console.log("[POSTGRES] Pool closed");
        } catch (err) {
          console.error("[POSTGRES] Close error:", err.message);
        }
      },
    };
    text3 = "postgres";
    memory = options2.postgres;
    value("store", "PostgreSQL enabled - Unlimited storage with persistence");
  } catch (err) {
    value("warning", "PostgreSQL initialization failed: " + err.message);
  }
}
if (text3 === "memory" && MYSQL_URL) {
  try {
    const createRequireResultResult = createRequireResult("mysql2/promise");
    let value3 = null;
    let value4 = null;
    let count4 = 0;
    let flag = false;
    const count5 = 3;
    options3.mysql = {
      async getConn() {
        if (flag) {
          throw new Error("MySQL connection permanently failed after multiple attempts");
        }
        if (value3) {
          return value3;
        }
        if (value4) {
          return value4;
        }
        if (count4 >= count5) {
          flag = true;
          value("error", "MySQL: Max connection attempts reached, disabling MySQL adapter");
          throw new Error("Max MySQL connection attempts reached");
        }
        value4 = (async () => {
          try {
            count4++;
            value3 = await createRequireResultResult.createConnection(MYSQL_URL);
            await value3.execute(
              "\n              CREATE TABLE IF NOT EXISTS messages (\n                jid VARCHAR(255) NOT NULL,\n                id VARCHAR(255) PRIMARY KEY,\n                ts BIGINT NOT NULL,\n                data LONGBLOB NOT NULL,\n                INDEX idx_jid (jid),\n                INDEX idx_ts (ts)\n              ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci\n            ",
            );
            await value3.execute(
              "\n              CREATE TABLE IF NOT EXISTS message_counts (\n                chat_id VARCHAR(255) NOT NULL,\n                user_id VARCHAR(255) NOT NULL,\n                count INT DEFAULT 0,\n                PRIMARY KEY (chat_id, user_id)\n              ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci\n            ",
            );
            await value3.execute(
              "\n              CREATE TABLE IF NOT EXISTS metadata (\n                `key` VARCHAR(255) PRIMARY KEY,\n                value TEXT\n              ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci\n            ",
            );
            await value3.execute(
              "\n              CREATE TABLE IF NOT EXISTS contacts (\n                jid VARCHAR(255) PRIMARY KEY,\n                name TEXT,\n                notify TEXT,\n                verified_name TEXT,\n                ts BIGINT NOT NULL\n              ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci\n            ",
            );
            await value3.execute(
              "\n              CREATE TABLE IF NOT EXISTS chats (\n                jid VARCHAR(255) PRIMARY KEY,\n                name TEXT,\n                conversation_timestamp BIGINT,\n                unread_count INT DEFAULT 0,\n                ts BIGINT NOT NULL\n              ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci\n            ",
            );
            await value3.execute(
              "\n              CREATE TABLE IF NOT EXISTS settings (\n                chat_id VARCHAR(255) NOT NULL,\n                `key` VARCHAR(255) NOT NULL,\n                value TEXT,\n                ts BIGINT NOT NULL,\n                PRIMARY KEY (chat_id, `key`)\n              ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci\n            ",
            );
            value("store", "MySQL connection established and tables ready");
            return value3;
          } catch (err) {
            value("error", "MySQL connection error: " + err.message);
            value4 = null;
            value3 = null;
            throw err;
          }
        })();
        return value4;
      },
      async save(arg, arg2, arg3) {
        try {
          const getConnResult = await this.getConn();
          await getConnResult.execute(
            "INSERT INTO messages(jid,id,ts,data) VALUES(?,?,?,?)\n             ON DUPLICATE KEY UPDATE data=VALUES(data), ts=VALUES(ts)",
            [arg, arg2, Date.now(), callback(arg3)],
          );
        } catch (err) {
          console.error("[MYSQL] Save error:", err.message);
        }
      },
      async load(arg, arg2) {
        try {
          const getConnResult = await this.getConn();
          const [item] = await getConnResult.execute(
            "SELECT data FROM messages WHERE jid=? AND id=?",
            [arg, arg2],
          );
          if (item[0]) {
            return callback2(item[0].data);
          } else {
            return null;
          }
        } catch (err) {
          console.error("[MYSQL] Load error:", err.message);
          return null;
        }
      },
      async incrementCount(arg, arg2) {
        try {
          const getConnResult = await this.getConn();
          await getConnResult.execute(
            "INSERT INTO message_counts(chat_id, user_id, count) VALUES(?,?,1)\n             ON DUPLICATE KEY UPDATE count = count + 1",
            [arg, arg2],
          );
        } catch (err) {
          console.error("[MYSQL] Increment count error:", err.message);
        }
      },
      async getCount(arg, arg2) {
        try {
          const getConnResult = await this.getConn();
          const [item] = await getConnResult.execute(
            "SELECT count FROM message_counts WHERE chat_id=? AND user_id=?",
            [arg, arg2],
          );
          if (item[0]) {
            return item[0].count;
          } else {
            return 0;
          }
        } catch (err) {
          console.error("[MYSQL] Get count error:", err.message);
          return 0;
        }
      },
      async getAllCounts() {
        try {
          const getConnResult = await this.getConn();
          const [item] = await getConnResult.execute(
            "SELECT chat_id, user_id, count FROM message_counts",
          );
          const options4 = {
            isPublic: true,
            messageCount: {},
          };
          item.forEach((entry) => {
            if (!options4.messageCount[entry.chat_id]) {
              options4.messageCount[entry.chat_id] = {};
            }
            options4.messageCount[entry.chat_id][entry.user_id] = entry.count;
          });
          const [item2] = await getConnResult.execute(
            "SELECT value FROM metadata WHERE `key`='isPublic'",
          );
          if (item2[0]) {
            options4.isPublic = item2[0].value === "true";
          }
          return options4;
        } catch (err) {
          console.error("[MYSQL] Get all counts error:", err.message);
          return {
            isPublic: true,
            messageCount: {},
          };
        }
      },
      async setPublicMode(toString) {
        try {
          const getConnResult = await this.getConn();
          await getConnResult.execute(
            "INSERT INTO metadata(`key`, value) VALUES('isPublic', ?)\n             ON DUPLICATE KEY UPDATE value=VALUES(value)",
            [toString.toString()],
          );
        } catch (err) {
          console.error("[MYSQL] Set public mode error:", err.message);
        }
      },
      async setMetadata(arg, toString) {
        try {
          const getConnResult = await this.getConn();
          await getConnResult.execute(
            "INSERT INTO metadata(`key`, value) VALUES(?, ?)\n             ON DUPLICATE KEY UPDATE value=VALUES(value)",
            [arg, toString.toString()],
          );
        } catch (err) {
          console.error("[MYSQL] Set metadata error:", err.message);
        }
      },
      async getMetadata(arg) {
        try {
          const getConnResult = await this.getConn();
          const [item] = await getConnResult.execute("SELECT value FROM metadata WHERE `key`=?", [
            arg,
          ]);
          if (item[0]) {
            return item[0].value;
          } else {
            return null;
          }
        } catch (err) {
          console.error("[MYSQL] Get metadata error:", err.message);
          return null;
        }
      },
      async saveContact(arg, arg2) {
        try {
          const getConnResult = await this.getConn();
          await getConnResult.execute(
            "INSERT INTO contacts(jid, name, notify, verified_name, ts) VALUES(?, ?, ?, ?, ?)\n             ON DUPLICATE KEY UPDATE name=VALUES(name), notify=VALUES(notify), verified_name=VALUES(verified_name), ts=VALUES(ts)",
            [arg, arg2.name || "", arg2.notify || "", arg2.verifiedName || "", Date.now()],
          );
        } catch (err) {
          console.error("[MYSQL] Save contact error:", err.message);
        }
      },
      async getContact(arg) {
        try {
          const getConnResult = await this.getConn();
          const [item] = await getConnResult.execute("SELECT * FROM contacts WHERE jid=?", [arg]);
          return item[0] || null;
        } catch (err) {
          console.error("[MYSQL] Get contact error:", err.message);
          return null;
        }
      },
      async getAllContacts() {
        try {
          const getConnResult = await this.getConn();
          const [item] = await getConnResult.execute("SELECT jid, name, notify FROM contacts");
          const options4 = {};
          item.forEach((entry) => {
            options4[entry.jid] = {
              id: entry.jid,
              name: entry.name,
              notify: entry.notify,
            };
          });
          return options4;
        } catch (err) {
          console.error("[MYSQL] Get all contacts error:", err.message);
          return {};
        }
      },
      async saveChat(arg, arg2) {
        try {
          const getConnResult = await this.getConn();
          await getConnResult.execute(
            "INSERT INTO chats(jid, name, conversation_timestamp, unread_count, ts) VALUES(?, ?, ?, ?, ?)\n             ON DUPLICATE KEY UPDATE name=VALUES(name), conversation_timestamp=VALUES(conversation_timestamp), unread_count=VALUES(unread_count), ts=VALUES(ts)",
            [
              arg,
              arg2.name || "",
              arg2.conversationTimestamp || 0,
              arg2.unreadCount || 0,
              Date.now(),
            ],
          );
        } catch (err) {
          console.error("[MYSQL] Save chat error:", err.message);
        }
      },
      async getChat(arg) {
        try {
          const getConnResult = await this.getConn();
          const [item] = await getConnResult.execute("SELECT * FROM chats WHERE jid=?", [arg]);
          return item[0] || null;
        } catch (err) {
          console.error("[MYSQL] Get chat error:", err.message);
          return null;
        }
      },
      async getAllChats() {
        try {
          const getConnResult = await this.getConn();
          const [item] = await getConnResult.execute("SELECT * FROM chats");
          const options4 = {};
          item.forEach((entry) => {
            options4[entry.jid] = {
              id: entry.jid,
              name: entry.name,
              conversationTimestamp: entry.conversation_timestamp,
              unreadCount: entry.unread_count,
            };
          });
          return options4;
        } catch (err) {
          console.error("[MYSQL] Get all chats error:", err.message);
          return {};
        }
      },
      async deleteChat(arg) {
        try {
          const getConnResult = await this.getConn();
          await getConnResult.execute("DELETE FROM chats WHERE jid=?", [arg]);
        } catch (err) {
          console.error("[MYSQL] Delete chat error:", err.message);
        }
      },
      async saveSetting(arg, arg2, arg3) {
        try {
          const getConnResult = await this.getConn();
          await getConnResult.execute(
            "INSERT INTO settings(chat_id, `key`, value, ts) VALUES(?, ?, ?, ?)\n             ON DUPLICATE KEY UPDATE value=VALUES(value), ts=VALUES(ts)",
            [arg, arg2, JSON.stringify(arg3), Date.now()],
          );
        } catch (err) {
          console.error("[MYSQL] Save setting error:", err.message);
        }
      },
      async getSetting(arg, arg2) {
        try {
          const getConnResult = await this.getConn();
          const [item] = await getConnResult.execute(
            "SELECT value FROM settings WHERE chat_id=? AND `key`=?",
            [arg, arg2],
          );
          if (item[0]) {
            return JSON.parse(item[0].value);
          } else {
            return null;
          }
        } catch (err) {
          console.error("[MYSQL] Get setting error:", err.message);
          return null;
        }
      },
      async getAllSettings(arg) {
        try {
          const getConnResult = await this.getConn();
          const [item] = await getConnResult.execute(
            "SELECT `key`, value FROM settings WHERE chat_id=?",
            [arg],
          );
          const options4 = {};
          item.forEach((entry) => {
            options4[entry.key] = JSON.parse(entry.value);
          });
          return options4;
        } catch (err) {
          console.error("[MYSQL] Get all settings error:", err.message);
          return {};
        }
      },
      async cleanup() {
        try {
          const getConnResult = await this.getConn();
          const [item] = await getConnResult.execute("DELETE FROM messages WHERE ts < ?", [
            Date.now() - count2,
          ]);
          if (item.affectedRows > 0) {
            console.log("[MYSQL] Cleaned up " + item.affectedRows + " old messages");
          }
        } catch (err) {
          console.error("[MYSQL] Cleanup error:", err.message);
        }
      },
      async close() {
        try {
          if (value3) {
            await value3.end();
            value3 = null;
            console.log("[MYSQL] Connection closed");
          }
        } catch (err) {
          console.error("[MYSQL] Close error:", err.message);
        }
      },
    };
    text3 = "mysql";
    memory = options2.mysql;
    value("store", "MySQL enabled - Unlimited storage with persistence");
  } catch (err) {
    value("warning", "MySQL initialization failed: " + err.message);
  }
}
if (text3 === "memory" && DB_URL) {
  try {
    const createRequireResultResult = createRequireResult("better-sqlite3");
    const dirnameResult = path.dirname(DB_URL);
    if (!fs.existsSync(dirnameResult)) {
      fs.mkdirSync(dirnameResult, {
        recursive: true,
      });
    }
    const createRequireResultResult2 = new createRequireResultResult(DB_URL);
    createRequireResultResult2.pragma("journal_mode = WAL");
    createRequireResultResult2.pragma("synchronous = NORMAL");
    createRequireResultResult2.pragma("cache_size = -64000");
    createRequireResultResult2.pragma("temp_store = MEMORY");
    createRequireResultResult2
      .prepare(
        "\n      CREATE TABLE IF NOT EXISTS messages (\n        jid TEXT NOT NULL,\n        id TEXT PRIMARY KEY,\n        ts INTEGER NOT NULL,\n        data BLOB NOT NULL\n      )\n    ",
      )
      .run();
    createRequireResultResult2
      .prepare("CREATE INDEX IF NOT EXISTS idx_messages_jid ON messages(jid)")
      .run();
    createRequireResultResult2
      .prepare("CREATE INDEX IF NOT EXISTS idx_messages_ts ON messages(ts)")
      .run();
    createRequireResultResult2
      .prepare(
        "\n      CREATE TABLE IF NOT EXISTS message_counts (\n        chat_id TEXT NOT NULL,\n        user_id TEXT NOT NULL,\n        count INTEGER DEFAULT 0,\n        PRIMARY KEY (chat_id, user_id)\n      )\n    ",
      )
      .run();
    createRequireResultResult2
      .prepare(
        "\n      CREATE TABLE IF NOT EXISTS metadata (\n        key TEXT PRIMARY KEY,\n        value TEXT\n      )\n    ",
      )
      .run();
    createRequireResultResult2
      .prepare(
        "\n      CREATE TABLE IF NOT EXISTS contacts (\n        jid TEXT PRIMARY KEY,\n        name TEXT,\n        notify TEXT,\n        verified_name TEXT,\n        ts INTEGER NOT NULL\n      )\n    ",
      )
      .run();
    createRequireResultResult2
      .prepare(
        "\n      CREATE TABLE IF NOT EXISTS chats (\n        jid TEXT PRIMARY KEY,\n        name TEXT,\n        conversation_timestamp INTEGER,\n        unread_count INTEGER DEFAULT 0,\n        ts INTEGER NOT NULL\n      )\n    ",
      )
      .run();
    createRequireResultResult2
      .prepare(
        "\n      CREATE TABLE IF NOT EXISTS settings (\n        chat_id TEXT NOT NULL,\n        key TEXT NOT NULL,\n        value TEXT,\n        ts INTEGER NOT NULL,\n        PRIMARY KEY (chat_id, key)\n      )\n    ",
      )
      .run();
    const prepareResult = createRequireResultResult2.prepare(
      "INSERT OR REPLACE INTO messages VALUES (?,?,?,?)",
    );
    const prepareResult2 = createRequireResultResult2.prepare(
      "SELECT data FROM messages WHERE jid=? AND id=?",
    );
    const prepareResult3 = createRequireResultResult2.prepare("DELETE FROM messages WHERE ts < ?");
    const prepareResult4 = createRequireResultResult2.prepare(
      "SELECT COUNT(*) as count FROM messages WHERE jid=?",
    );
    const prepareResult5 = createRequireResultResult2.prepare(
      "\n      DELETE FROM messages WHERE jid=? AND id IN (\n        SELECT id FROM messages WHERE jid=? ORDER BY ts ASC LIMIT ?\n      )\n    ",
    );
    const prepareResult6 = createRequireResultResult2.prepare(
      "\n      INSERT INTO message_counts(chat_id, user_id, count) VALUES(?,?,1)\n      ON CONFLICT(chat_id, user_id) DO UPDATE SET count = count + 1\n    ",
    );
    const prepareResult7 = createRequireResultResult2.prepare(
      "SELECT count FROM message_counts WHERE chat_id=? AND user_id=?",
    );
    const prepareResult8 = createRequireResultResult2.prepare(
      "SELECT chat_id, user_id, count FROM message_counts",
    );
    const prepareResult9 = createRequireResultResult2.prepare(
      "SELECT value FROM metadata WHERE key='isPublic'",
    );
    const prepareResult10 = createRequireResultResult2.prepare(
      "INSERT OR REPLACE INTO metadata(key, value) VALUES('isPublic', ?)",
    );
    const prepareResult11 = createRequireResultResult2.prepare(
      "SELECT value FROM metadata WHERE key=?",
    );
    const prepareResult12 = createRequireResultResult2.prepare(
      "INSERT OR REPLACE INTO metadata(key, value) VALUES(?, ?)",
    );
    const prepareResult13 = createRequireResultResult2.prepare(
      "INSERT OR REPLACE INTO contacts(jid, name, notify, verified_name, ts) VALUES(?, ?, ?, ?, ?)",
    );
    const prepareResult14 = createRequireResultResult2.prepare(
      "SELECT * FROM contacts WHERE jid=?",
    );
    const prepareResult15 = createRequireResultResult2.prepare(
      "SELECT jid, name, notify FROM contacts",
    );
    const prepareResult16 = createRequireResultResult2.prepare(
      "INSERT OR REPLACE INTO chats(jid, name, conversation_timestamp, unread_count, ts) VALUES(?, ?, ?, ?, ?)",
    );
    const prepareResult17 = createRequireResultResult2.prepare("SELECT * FROM chats WHERE jid=?");
    const prepareResult18 = createRequireResultResult2.prepare("SELECT * FROM chats");
    const prepareResult19 = createRequireResultResult2.prepare("DELETE FROM chats WHERE jid=?");
    const prepareResult20 = createRequireResultResult2.prepare(
      "INSERT OR REPLACE INTO settings(chat_id, key, value, ts) VALUES(?, ?, ?, ?)",
    );
    const prepareResult21 = createRequireResultResult2.prepare(
      "SELECT value FROM settings WHERE chat_id=? AND key=?",
    );
    const prepareResult22 = createRequireResultResult2.prepare(
      "SELECT key, value FROM settings WHERE chat_id=?",
    );
    options3.sqlite = {
      save(arg, arg2, arg3) {
        try {
          prepareResult.run(arg, arg2, Date.now(), callback(arg3));
          const { count } = prepareResult4.get(arg);
          if (count > options2.sqlite) {
            const value3 = count - options2.sqlite;
            prepareResult5.run(arg, arg, value3);
          }
        } catch (err) {
          console.error("[SQLITE] Save error:", err.message);
        }
      },
      load(arg, arg2) {
        try {
          const cached = prepareResult2.get(arg, arg2);
          if (cached) {
            return callback2(cached.data);
          } else {
            return null;
          }
        } catch (err) {
          console.error("[SQLITE] Load error:", err.message);
          return null;
        }
      },
      incrementCount(arg, arg2) {
        try {
          prepareResult6.run(arg, arg2);
        } catch (err) {
          console.error("[SQLITE] Increment count error:", err.message);
        }
      },
      getCount(arg, arg2) {
        try {
          const cached = prepareResult7.get(arg, arg2);
          if (cached) {
            return cached.count;
          } else {
            return 0;
          }
        } catch (err) {
          console.error("[SQLITE] Get count error:", err.message);
          return 0;
        }
      },
      getAllCounts() {
        try {
          const allResult = prepareResult8.all();
          const options4 = {
            isPublic: true,
            messageCount: {},
          };
          allResult.forEach((entry) => {
            if (!options4.messageCount[entry.chat_id]) {
              options4.messageCount[entry.chat_id] = {};
            }
            options4.messageCount[entry.chat_id][entry.user_id] = entry.count;
          });
          const cached = prepareResult9.get();
          if (cached) {
            options4.isPublic = cached.value === "true";
          }
          return options4;
        } catch (err) {
          console.error("[SQLITE] Get all counts error:", err.message);
          return {
            isPublic: true,
            messageCount: {},
          };
        }
      },
      setPublicMode(toString) {
        try {
          prepareResult10.run(toString.toString());
        } catch (err) {
          console.error("[SQLITE] Set public mode error:", err.message);
        }
      },
      setMetadata(arg, toString) {
        try {
          prepareResult12.run(arg, toString.toString());
        } catch (err) {
          console.error("[SQLITE] Set metadata error:", err.message);
        }
      },
      getMetadata(arg) {
        try {
          const cached = prepareResult11.get(arg);
          if (cached) {
            return cached.value;
          } else {
            return null;
          }
        } catch (err) {
          console.error("[SQLITE] Get metadata error:", err.message);
          return null;
        }
      },
      saveContact(arg, arg2) {
        try {
          prepareResult13.run(
            arg,
            arg2.name || "",
            arg2.notify || "",
            arg2.verifiedName || "",
            Date.now(),
          );
        } catch (err) {
          console.error("[SQLITE] Save contact error:", err.message);
        }
      },
      getContact(arg) {
        try {
          return prepareResult14.get(arg) || null;
        } catch (err) {
          console.error("[SQLITE] Get contact error:", err.message);
          return null;
        }
      },
      getAllContacts() {
        try {
          const allResult = prepareResult15.all();
          const options4 = {};
          allResult.forEach((entry) => {
            options4[entry.jid] = {
              id: entry.jid,
              name: entry.name,
              notify: entry.notify,
            };
          });
          return options4;
        } catch (err) {
          console.error("[SQLITE] Get all contacts error:", err.message);
          return {};
        }
      },
      saveChat(arg, arg2) {
        try {
          prepareResult16.run(
            arg,
            arg2.name || "",
            arg2.conversationTimestamp || 0,
            arg2.unreadCount || 0,
            Date.now(),
          );
        } catch (err) {
          console.error("[SQLITE] Save chat error:", err.message);
        }
      },
      getChat(arg) {
        try {
          return prepareResult17.get(arg) || null;
        } catch (err) {
          console.error("[SQLITE] Get chat error:", err.message);
          return null;
        }
      },
      getAllChats() {
        try {
          const allResult = prepareResult18.all();
          const options4 = {};
          allResult.forEach((entry) => {
            options4[entry.jid] = {
              id: entry.jid,
              name: entry.name,
              conversationTimestamp: entry.conversation_timestamp,
              unreadCount: entry.unread_count,
            };
          });
          return options4;
        } catch (err) {
          console.error("[SQLITE] Get all chats error:", err.message);
          return {};
        }
      },
      deleteChat(arg) {
        try {
          prepareResult19.run(arg);
        } catch (err) {
          console.error("[SQLITE] Delete chat error:", err.message);
        }
      },
      saveSetting(arg, arg2, arg3) {
        try {
          prepareResult20.run(arg, arg2, JSON.stringify(arg3), Date.now());
        } catch (err) {
          console.error("[SQLITE] Save setting error:", err.message);
        }
      },
      getSetting(arg, arg2) {
        try {
          const cached = prepareResult21.get(arg, arg2);
          if (cached) {
            return JSON.parse(cached.value);
          } else {
            return null;
          }
        } catch (err) {
          console.error("[SQLITE] Get setting error:", err.message);
          return null;
        }
      },
      getAllSettings(arg) {
        try {
          const allResult = prepareResult22.all(arg);
          const options4 = {};
          allResult.forEach((entry) => {
            options4[entry.key] = JSON.parse(entry.value);
          });
          return options4;
        } catch (err) {
          console.error("[SQLITE] Get all settings error:", err.message);
          return {};
        }
      },
      cleanup() {
        try {
          const runResult = prepareResult3.run(Date.now() - count2);
          if (runResult.changes > 0) {
            console.log("[SQLITE] Cleaned up " + runResult.changes + " old messages");
          }
        } catch (err) {
          console.error("[SQLITE] Cleanup error:", err.message);
        }
      },
      close() {
        try {
          createRequireResultResult2.close();
          console.log("[SQLITE] Database closed");
        } catch (err) {
          console.error("[SQLITE] Close error:", err.message);
        }
      },
    };
    text3 = "sqlite";
    memory = options2.sqlite;
    value(
      "store",
      "SQLite enabled - Max " + options2.sqlite + " messages per chat with persistence",
    );
  } catch (err) {
    value("warning", "SQLite initialization failed: " + err.message);
    value("info", "Falling back to memory + JSON file storage");
  }
}
if (text3 === "memory") {
  value("store", "Using JSON - Max " + options2.memory + " messages per chat");
}
const options4 = {
  messages: {},
  contacts: {},
  chats: {},
  messageCount: {},
  isPublic: true,
  botMode: "public",
  async readFromFile(filePath = text) {
    try {
      if (text3 !== "memory") {
        const getAllContactsResult = await options3[text3].getAllContacts();
        const getAllChatsResult = await options3[text3].getAllChats();
        const getBotModeResult = await this.getBotMode();
        this.contacts = getAllContactsResult;
        this.chats = getAllChatsResult;
        this.botMode = getBotModeResult;
      } else if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        this.contacts = parsed.contacts || {};
        this.chats = parsed.chats || {};
        this.botMode = parsed.botMode || "public";
        this.messages = parsed.messages || {};
        this.cleanupData();
      }
    } catch (err) {
      console.warn("[STORE] Failed to read store file:", err.message);
    }
    await this.loadMessageCounts();
  },
  async writeToFile(filePath = text) {
    try {
      if (text3 !== "memory") {
        return;
      }
      const options5 = {
        contacts: this.contacts,
        chats: this.chats,
        botMode: this.botMode || "public",
        messages: this.messages,
      };
      const options52 = options5;
      fs.writeFileSync(filePath, JSON.stringify(options52, null, 2));
    } catch (err) {
      console.warn("[STORE] Failed to write store file:", err.message);
    }
    await this.saveMessageCounts();
  },
  async loadMessageCounts() {
    if (text3 === "memory") {
      try {
        if (fs.existsSync(text2)) {
          const parsed = JSON.parse(fs.readFileSync(text2, "utf-8"));
          this.messageCount = parsed.messageCount || parsed;
          this.isPublic = typeof parsed.isPublic === "boolean" ? parsed.isPublic : true;
        }
      } catch (err) {
        console.warn("[STORE] Failed to read message count file:", err.message);
      }
    }
  },
  async saveMessageCounts() {
    if (text3 === "memory") {
      try {
        const dirnameResult = path.dirname(text2);
        if (!fs.existsSync(dirnameResult)) {
          fs.mkdirSync(dirnameResult, {
            recursive: true,
          });
        }
        const options5 = {
          isPublic: this.isPublic,
          messageCount: this.messageCount,
        };
        const options52 = options5;
        fs.writeFileSync(text2, JSON.stringify(options52, null, 2));
      } catch (err) {
        console.warn("[STORE] Failed to write message count file:", err.message);
      }
    }
  },
  cleanupData() {
    if (this.messages && text3 === "memory") {
      Object.keys(this.messages).forEach((entry) => {
        if (typeof this.messages[entry] === "object" && !Array.isArray(this.messages[entry])) {
          const values = Object.values(this.messages[entry]);
          this.messages[entry] = values.slice(-count);
        } else if (Array.isArray(this.messages[entry])) {
          if (this.messages[entry].length > count) {
            this.messages[entry] = this.messages[entry].slice(-count);
          }
        }
      });
    }
    if (this.chats) {
      Object.keys(this.chats).forEach((entry) => {
        if (this.chats[entry].messages) {
          delete this.chats[entry].messages;
        }
      });
    }
  },
  bind(arg) {
    arg.on("messages.upsert", async ({ messages }) => {
      for (const key of messages) {
        if (!key.key?.remoteJid) {
          continue;
        }
        const chatId = key.key.remoteJid;
        const value3 = fn(key);
        if (text3 === "memory") {
          this.messages[chatId] = this.messages[chatId] || [];
          this.messages[chatId].push(value3);
          if (this.messages[chatId].length > count) {
            this.messages[chatId] = this.messages[chatId].slice(-count);
          }
        } else {
          try {
            await options3[text3].save(chatId, key.key.id, value3);
          } catch (err) {
            console.error("[STORE] Failed to save message " + key.key.id + ":", err.message);
          }
        }
      }
    });
    arg.on("contacts.update", async (eventHandler) => {
      for (const value3 of eventHandler) {
        if (value3.id) {
          const options5 = {
            id: value3.id,
            name: value3.notify || value3.name || value3.verifiedName || "",
            notify: value3.notify,
            verifiedName: value3.verifiedName,
          };
          const options52 = options5;
          if (text3 === "memory") {
            this.contacts[value3.id] = options52;
          } else {
            try {
              await options3[text3].saveContact(value3.id, options52);
            } catch (err) {
              console.error("[STORE] Failed to save contact:", err.message);
            }
          }
        }
      }
    });
    arg.on("contacts.set", async (eventHandler) => {
      for (const value3 of eventHandler) {
        if (value3.id) {
          const options5 = {
            id: value3.id,
            name: value3.notify || value3.name || value3.verifiedName || "",
            notify: value3.notify,
            verifiedName: value3.verifiedName,
          };
          const options52 = options5;
          if (text3 === "memory") {
            this.contacts[value3.id] = options52;
          } else {
            try {
              await options3[text3].saveContact(value3.id, options52);
            } catch (err) {
              console.error("[STORE] Failed to save contact:", err.message);
            }
          }
        }
      }
    });
    arg.on("chats.set", async (eventHandler) => {
      for (const value3 of eventHandler) {
        if (value3.id) {
          const options5 = {
            id: value3.id,
            name: value3.name || value3.subject || "",
            conversationTimestamp: value3.conversationTimestamp,
            unreadCount: value3.unreadCount || 0,
          };
          const options52 = options5;
          if (text3 === "memory") {
            this.chats[value3.id] = options52;
          } else {
            try {
              await options3[text3].saveChat(value3.id, options52);
            } catch (err) {
              console.error("[STORE] Failed to save chat:", err.message);
            }
          }
        }
      }
    });
    arg.on("chats.update", async (eventHandler) => {
      for (const value3 of eventHandler) {
        if (value3.id) {
          if (text3 === "memory") {
            const options5 = this.chats[value3.id] || {};
            this.chats[value3.id] = {
              id: value3.id,
              name: value3.name || value3.subject || options5.name || "",
              conversationTimestamp: value3.conversationTimestamp || options5.conversationTimestamp,
              unreadCount:
                value3.unreadCount !== undefined ? value3.unreadCount : options5.unreadCount,
            };
          } else {
            try {
              const options5 = (await options3[text3].getChat(value3.id)) || {};
              const options6 = {
                id: value3.id,
                name: value3.name || value3.subject || options5.name || "",
                conversationTimestamp:
                  value3.conversationTimestamp || options5.conversation_timestamp,
                unreadCount:
                  value3.unreadCount !== undefined ? value3.unreadCount : options5.unread_count,
              };
              await options3[text3].saveChat(value3.id, options6);
            } catch (err) {
              console.error("[STORE] Failed to update chat:", err.message);
            }
          }
        }
      }
    });
    arg.on("chats.delete", async (eventHandler) => {
      for (const value3 of eventHandler) {
        if (text3 === "memory") {
          delete this.chats[value3];
          delete this.messages[value3];
        } else {
          try {
            await options3[text3].deleteChat(value3);
          } catch (err) {
            console.error("[STORE] Failed to delete chat:", err.message);
          }
        }
      }
    });
  },
  async loadMessage(arg, arg2) {
    if (text3 === "memory") {
      const value3 = this.messages[arg]?.find((key) => key.key.id === arg2) || null;
      return value3;
    } else {
      try {
        return await options3[text3].load(arg, arg2);
      } catch (err) {
        console.error("[STORE] Failed to load message " + arg2 + ":", err.message);
        return null;
      }
    }
  },
  async saveSetting(arg, arg2, arg3) {
    if (text3 === "memory") {
      const text4 = "./data";
      if (!fs.existsSync(text4)) {
        fs.mkdirSync(text4, {
          recursive: true,
        });
      }
      const joinedPath = path.join(text4, arg2 + ".json");
      try {
        fs.writeFileSync(joinedPath, JSON.stringify(arg3, null, 2));
      } catch (err) {
        console.error("[STORE] Failed to save setting " + arg2 + ":", err.message);
      }
    } else {
      try {
        await options3[text3].saveSetting(arg, arg2, arg3);
      } catch (err) {
        console.error("[STORE] Failed to save setting " + arg2 + ":", err.message);
      }
    }
  },
  async getSetting(arg, arg2) {
    if (text3 === "memory") {
      const text4 = "./data";
      const joinedPath = path.join(text4, arg2 + ".json");
      try {
        if (fs.existsSync(joinedPath)) {
          const parsed = JSON.parse(fs.readFileSync(joinedPath, "utf-8"));
          if (parsed.enabled !== undefined) {
            return parsed;
          }
          if (parsed[arg] !== undefined) {
            return parsed[arg];
          }
          if (
            typeof parsed === "object" &&
            parsed !== null &&
            !Array.isArray(parsed) &&
            Object.keys(parsed).length > 0
          ) {
            return parsed;
          }
          return null;
        }
        return null;
      } catch (err) {
        console.error("[STORE] Failed to get setting " + arg2 + ":", err.message);
        return null;
      }
    } else {
      try {
        return await options3[text3].getSetting(arg, arg2);
      } catch (err) {
        console.error("[STORE] Failed to get setting " + arg2 + ":", err.message);
        return null;
      }
    }
  },
  async getAllSettings(arg) {
    if (text3 === "memory") {
      const text4 = "./data";
      const options5 = {};
      try {
        if (fs.existsSync(text4)) {
          const filtered = fs.readdirSync(text4).filter((item) => item.endsWith(".json"));
          for (const value3 of filtered) {
            const baseName = path.basename(value3, ".json");
            if (baseName === "messageCount" || baseName === "owner") {
              continue;
            }
            const joinedPath = path.join(text4, value3);
            const parsed = JSON.parse(fs.readFileSync(joinedPath, "utf-8"));
            if (parsed[arg]) {
              options5[baseName] = parsed[arg];
            }
          }
        }
        return options5;
      } catch (err) {
        console.error("[STORE] Failed to get all settings:", err.message);
        return {};
      }
    } else {
      try {
        return await options3[text3].getAllSettings(arg);
      } catch (err) {
        console.error("[STORE] Failed to get all settings:", err.message);
        return {};
      }
    }
  },
  async setBotMode(search) {
    const items = ["public", "private", "groups", "inbox", "self"];
    if (!items.includes(search)) {
      console.warn("[STORE] Invalid mode: " + search + ", defaulting to public");
      search = "public";
    }
    if (text3 === "memory") {
      this.botMode = search;
    } else {
      try {
        await options3[text3].setMetadata("botMode", search);
      } catch (err) {
        console.error("[STORE] Failed to set bot mode:", err.message);
      }
    }
  },
  async getBotMode() {
    if (text3 === "memory") {
      return this.botMode || "public";
    } else {
      try {
        const getMetadata = await options3[text3].getMetadata("botMode");
        return getMetadata || "public";
      } catch (err) {
        console.error("[STORE] Failed to get bot mode:", err.message);
        return "public";
      }
    }
  },
  async incrementMessageCount(arg, arg2, arg3) {
    if (text3 === "memory") {
      if (!this.messageCount[arg]) {
        this.messageCount[arg] = {};
      }
      if (!this.messageCount[arg][arg2]) {
        this.messageCount[arg][arg2] = 0;
      }
      this.messageCount[arg][arg2]++;
    } else {
      try {
        await options3[text3].incrementCount(arg, arg2);
      } catch (err) {
        console.error("[STORE] Failed to increment count for " + arg2 + ":", err.message);
      }
    }
  },
  async getMessageCount(arg, arg2) {
    if (text3 === "memory") {
      return this.messageCount[arg]?.[arg2] || 0;
    } else {
      try {
        return await options3[text3].getCount(arg, arg2);
      } catch (err) {
        console.error("[STORE] Failed to get count for " + arg2 + ":", err.message);
        return 0;
      }
    }
  },
  async getAllMessageCounts() {
    if (text3 === "memory") {
      const options5 = {
        isPublic: this.isPublic,
        messageCount: this.messageCount,
      };
      return options5;
    } else {
      try {
        return await options3[text3].getAllCounts();
      } catch (err) {
        console.error("[STORE] Failed to get all counts:", err.message);
        return {
          isPublic: true,
          messageCount: {},
        };
      }
    }
  },
  async setPublicMode(arg) {
    if (text3 === "memory") {
      this.isPublic = arg;
    } else {
      try {
        await options3[text3].setPublicMode(arg);
      } catch (err) {
        console.error("[STORE] Failed to set public mode:", err.message);
      }
    }
  },
  async getPublicMode() {
    if (text3 === "memory") {
      return this.isPublic;
    } else {
      try {
        const getAllCountsResult = await options3[text3].getAllCounts();
        return getAllCountsResult.isPublic;
      } catch (err) {
        console.error("[STORE] Failed to get public mode:", err.message);
        return true;
      }
    }
  },
  getStats() {
    let count4 = 0;
    const length = Object.keys(this.contacts).length;
    const length2 = Object.keys(this.chats).length;
    let count5 = 0;
    if (text3 === "memory") {
      Object.values(this.messages).forEach((entry) => {
        if (Array.isArray(entry)) {
          count4 += entry.length;
        }
      });
      Object.values(this.messageCount).forEach((entry) => {
        if (typeof entry === "object") {
          count5 += Object.keys(entry).length;
        }
      });
    }
    return {
      backend: text3,
      messages: text3 === "memory" ? count4 : "stored in database",
      contacts: length,
      chats: length2,
      messageCounts: text3 === "memory" ? count5 : "stored in database",
      maxMessagesPerChat: memory === Infinity ? "unlimited" : memory,
      isPublic: this.isPublic,
      botMode: this.botMode,
    };
  },
};
if (text3 !== "memory") {
  setTimeout(() => {
    if (options3[text3].cleanup) {
      Promise.resolve(options3[text3].cleanup()).catch((arg) =>
        console.error("[STORE] Initial cleanup error:", arg),
      );
    }
  }, 300000);
  value2 = setInterval(() => {
    if (options3[text3].cleanup) {
      Promise.resolve(options3[text3].cleanup()).catch((arg) =>
        console.error("[STORE] Periodic cleanup error:", arg),
      );
    }
  }, count3);
}
if (text3 === "memory") {
  setInterval(() => {
    options4.writeToFile();
  }, 300000);
}
setInterval(() => {
  if (options4.chats) {
    let count4 = 0;
    Object.keys(options4.chats).forEach((entry) => {
      if (options4.chats[entry].messages) {
        delete options4.chats[entry].messages;
        count4++;
      }
    });
    if (count4 > 0) {
      console.log("[STORE] Cleaned messages from " + count4 + " chats");
    }
  }
}, 60000);
const callback3 = async (arg) => {
  console.log("[STORE] Received " + arg + ", shutting down gracefully...");
  if (value2) {
    clearInterval(value2);
    value2 = null;
  }
  if (text3 === "memory") {
    options4.writeToFile();
  }
  if (text3 !== "memory" && options3[text3].close) {
    try {
      await options3[text3].close();
    } catch (err) {
      console.error("[STORE] Error during shutdown:", err.message);
    }
  }
  console.log("[STORE] Shutdown complete");
};
process.on("SIGINT", async () => {
  await callback3("SIGINT");
  process.exit(0);
});
process.on("SIGTERM", async () => {
  await callback3("SIGTERM");
  process.exit(0);
});
process.on("beforeExit", async () => {
  if (text3 === "memory") {
    options4.writeToFile();
  }
});
process.on("uncaughtException", (eventHandler) => {
  console.error("[STORE] Uncaught exception:", eventHandler);
  if (text3 === "memory") {
    options4.writeToFile();
  }
});
process.on("unhandledRejection", (eventHandler, eventHandler2) => {
  console.error("[STORE] Unhandled rejection at:", eventHandler2, "reason:", eventHandler);
});
export default options4;
