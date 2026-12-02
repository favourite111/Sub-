//
// Lightweight Baileys store (clean rewrite).
//
// Picks ONE storage backend at startup, in this order (first one that initialises wins):
//   MONGO_URL -> POSTGRES_URL -> MYSQL_URL -> DB_URL (SQLite file) -> memory + JSON files
// DATABASE_URL is accepted too and is routed to MONGO_URL / POSTGRES_URL / MYSQL_URL by its scheme.
//
// Every database backend exposes the same adapter interface:
//   save(jid, id, message)            load(jid, id)
//   incrementCount(chatId, userId)    getCount(chatId, userId)      getAllCounts()
//   setPublicMode(value)              setMetadata(key, value)       getMetadata(key)
//   saveContact(jid, contact)         getContact(jid)               getAllContacts()
//   saveChat(jid, chat)               getChat(jid)                  getAllChats()     deleteChat(jid)
//   saveSetting(chatId, key, value)   getSetting(chatId, key)       getAllSettings(chatId)
//   cleanup()                         close()
//
// The exported `store` object (module.exports) is what the bot uses.

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

// ───────────────────────────── logging ─────────────────────────────

let log;
try {
  log = require("./print").printLog;
} catch (err) {
  log = (level, message) => console.log("[" + level.toUpperCase() + "] " + message);
}

// ───────────────────────────── configuration ─────────────────────────────

const STORE_FILE = "./data/baileys_store.json";
const MESSAGE_COUNT_FILE = "./data/messageCount.json";
const SETTINGS_DIR = "./data";

// DATABASE_URL is routed to the matching specific variable (unless that one is already set)
(function routeDatabaseUrl() {
  const url = process.env.DATABASE_URL;
  if (!url) return;
  if (/^mongodb(\+srv)?:\/\//i.test(url)) {
    if (!process.env.MONGO_URL) process.env.MONGO_URL = url;
  } else if (/^postgres(ql)?:\/\//i.test(url)) {
    if (!process.env.POSTGRES_URL) process.env.POSTGRES_URL = url;
  } else if (/^mysql2?:\/\//i.test(url)) {
    if (!process.env.MYSQL_URL) process.env.MYSQL_URL = url;
  }
})();

const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL; // path of the SQLite file

/** Max messages kept per chat, by backend (used by SQLite trimming and getStats). */
const MAX_MESSAGES_PER_CHAT = {
  memory: 20,
  sqlite: 70,
  mongo: Infinity,
  postgres: Infinity,
  mysql: Infinity,
};

/** Per-chat cap for the in-memory store; ../config.js `maxStoreMessages` overrides the default. */
const MEMORY_MESSAGE_CAP = (() => {
  try {
    const config = require("../config.js");
    if (config.maxStoreMessages && typeof config.maxStoreMessages === "number") {
      return config.maxStoreMessages;
    }
  } catch (err) {
    // no config file: use the default
  }
  return 20;
})();

const MESSAGE_RETENTION_MS = 30 * 24 * 60 * 60 * 1000; // database messages older than this are purged
const DB_CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
const DB_FIRST_CLEANUP_DELAY_MS = 5 * 60 * 1000;
const MEMORY_SAVE_INTERVAL_MS = 5 * 60 * 1000;
const CHAT_MESSAGES_STRIP_INTERVAL_MS = 60 * 1000;

const BOT_MODES = ["public", "private", "groups", "inbox", "self"];

// ───────────────────────────── shared helpers ─────────────────────────────

/** Message payloads are stored deflate-compressed in the databases. */
function compress(data) {
  try {
    return zlib.deflateSync(JSON.stringify(data));
  } catch (err) {
    console.error("[STORE] Compression error:", err.message);
    return Buffer.from(JSON.stringify(data));
  }
}

function decompress(buffer) {
  try {
    return JSON.parse(zlib.inflateSync(buffer));
  } catch (err) {
    console.error("[STORE] Decompression error:", err.message);
    try {
      return JSON.parse(buffer.toString()); // older rows were stored uncompressed
    } catch (err2) {
      return null;
    }
  }
}

/** Keeps only the fields of a Baileys message that the bot needs. */
function slimMessage(msg) {
  return {
    key: msg.key,
    message: msg.message,
    messageTimestamp: msg.messageTimestamp,
    participant: msg.participant,
    pushName: msg.pushName,
    broadcast: msg.broadcast,
  };
}

/**
 * Wraps an adapter method so any error is logged as "[TAG] <What> error: ..." and `fallback`
 * is returned instead. Works for both sync and async methods and keeps `this`.
 */
function guarded(tag, what, fallback, fn) {
  const fail = (err) => {
    console.error("[" + tag + "] " + what + " error:", err.message);
    return typeof fallback === "function" ? fallback() : fallback;
  };
  return function (...args) {
    try {
      const result = fn.apply(this, args);
      return result && typeof result.then === "function" ? result.catch(fail) : result;
    } catch (err) {
      return fail(err);
    }
  };
}

const emptyCounts = () => ({ isPublic: true, messageCount: {} });
const emptyMap = () => ({});

/** [{chatId, userId, count}] -> { chatId: { userId: count } } */
function groupCounts(entries) {
  const grouped = {};
  for (const { chatId, userId, count } of entries) {
    if (!grouped[chatId]) grouped[chatId] = {};
    grouped[chatId][userId] = count;
  }
  return grouped;
}

const toContactMap = (rows) => {
  const map = {};
  for (const row of rows) map[row.jid] = { id: row.jid, name: row.name, notify: row.notify };
  return map;
};

/** `columns` maps row field names (camelCase for Mongo, snake_case for SQL). */
const toChatMap = (rows, timestampField, unreadField) => {
  const map = {};
  for (const row of rows) {
    map[row.jid] = {
      id: row.jid,
      name: row.name,
      conversationTimestamp: row[timestampField],
      unreadCount: row[unreadField],
    };
  }
  return map;
};

const contactValues = (jid, contact) => [
  jid,
  contact.name || "",
  contact.notify || "",
  contact.verifiedName || "",
  Date.now(),
];

const chatValues = (jid, chat) => [
  jid,
  chat.name || "",
  chat.conversationTimestamp || 0,
  chat.unreadCount || 0,
  Date.now(),
];

// ───────────────────────────── MongoDB backend ─────────────────────────────

function createMongoAdapter() {
  const mongoose = require("mongoose");
  const { Schema } = mongoose;

  const messageSchema = new Schema({
    jid: { type: String, index: true },
    id: { type: String, unique: true },
    data: Buffer,
    ts: { type: Number, index: true },
  });

  const messageCountSchema = new Schema({
    chatId: { type: String, required: true },
    userId: { type: String, required: true },
    count: { type: Number, default: 0 },
  });
  messageCountSchema.index({ chatId: 1, userId: 1 }, { unique: true });

  const metadataSchema = new Schema({
    key: { type: String, unique: true, required: true },
    value: { type: String, required: true },
  });

  const contactSchema = new Schema({
    jid: { type: String, unique: true, required: true },
    name: { type: String, default: "" },
    notify: String,
    verifiedName: String,
    ts: { type: Number, default: Date.now },
  });

  const chatSchema = new Schema({
    jid: { type: String, unique: true, required: true },
    name: String,
    conversationTimestamp: Number,
    unreadCount: { type: Number, default: 0 },
    ts: { type: Number, default: Date.now },
  });

  const settingSchema = new Schema({
    chatId: { type: String, required: true },
    key: { type: String, required: true },
    value: Schema.Types.Mixed,
    ts: { type: Number, default: Date.now },
  });
  settingSchema.index({ chatId: 1, key: 1 }, { unique: true });

  mongoose.connect(MONGO_URL).catch((err) => console.error("[MONGO] Connection error:", err));

  const Message = mongoose.model("Message", messageSchema);
  const MessageCount = mongoose.model("MessageCount", messageCountSchema);
  const Metadata = mongoose.model("Metadata", metadataSchema);
  const Contact = mongoose.model("Contact", contactSchema);
  const Chat = mongoose.model("Chat", chatSchema);
  const Setting = mongoose.model("Setting", settingSchema);

  const upsert = { upsert: true };
  const g = (what, fallback, fn) => guarded("MONGO", what, fallback, fn);

  return {
    save: g("Save", undefined, async (jid, id, message) => {
      await Message.updateOne({ jid, id }, { data: compress(message), ts: Date.now() }, upsert);
    }),

    load: g("Load", null, async (jid, id) => {
      const found = await Message.findOne({ jid, id });
      return found ? decompress(found.data) : null;
    }),

    incrementCount: g("Increment count", undefined, async (chatId, userId) => {
      await MessageCount.updateOne({ chatId, userId }, { $inc: { count: 1 } }, upsert);
    }),

    getCount: g("Get count", 0, async (chatId, userId) => {
      const found = await MessageCount.findOne({ chatId, userId });
      return found ? found.count : 0;
    }),

    getAllCounts: g("Get all counts", emptyCounts, async () => {
      const rows = await MessageCount.find({});
      const result = { isPublic: true, messageCount: groupCounts(rows) };
      const flag = await Metadata.findOne({ key: "isPublic" });
      if (flag) result.isPublic = flag.value === "true";
      return result;
    }),

    setPublicMode: g("Set public mode", undefined, async (value) => {
      await Metadata.updateOne({ key: "isPublic" }, { key: "isPublic", value: value.toString() }, upsert);
    }),

    setMetadata: g("Set metadata", undefined, async (key, value) => {
      await Metadata.updateOne({ key }, { key, value: value.toString() }, upsert);
    }),

    getMetadata: g("Get metadata", null, async (key) => {
      const found = await Metadata.findOne({ key });
      return found ? found.value : null;
    }),

    saveContact: g("Save contact", undefined, async (jid, contact) => {
      await Contact.updateOne({ jid }, { ...contact, jid, ts: Date.now() }, upsert);
    }),

    getContact: g("Get contact", null, async (jid) => Contact.findOne({ jid })),

    getAllContacts: g("Get all contacts", emptyMap, async () => toContactMap(await Contact.find({}))),

    saveChat: g("Save chat", undefined, async (jid, chat) => {
      await Chat.updateOne({ jid }, { ...chat, jid, ts: Date.now() }, upsert);
    }),

    getChat: g("Get chat", null, async (jid) => Chat.findOne({ jid })),

    getAllChats: g("Get all chats", emptyMap, async () =>
      toChatMap(await Chat.find({}), "conversationTimestamp", "unreadCount"),
    ),

    deleteChat: g("Delete chat", undefined, async (jid) => {
      await Chat.deleteOne({ jid });
    }),

    saveSetting: g("Save setting", undefined, async (chatId, key, value) => {
      await Setting.updateOne({ chatId, key }, { chatId, key, value, ts: Date.now() }, upsert);
    }),

    getSetting: g("Get setting", null, async (chatId, key) => {
      const found = await Setting.findOne({ chatId, key });
      return found ? found.value : null;
    }),

    getAllSettings: g("Get all settings", emptyMap, async (chatId) => {
      const rows = await Setting.find({ chatId });
      const settings = {};
      for (const row of rows) settings[row.key] = row.value;
      return settings;
    }),

    cleanup: g("Cleanup", undefined, async () => {
      const result = await Message.deleteMany({ ts: { $lt: Date.now() - MESSAGE_RETENTION_MS } });
      if (result.deletedCount > 0) {
        console.log("[MONGO] Cleaned up " + result.deletedCount + " old messages");
      }
    }),

    close: g("Close", undefined, async () => {
      await mongoose.connection.close();
      console.log("[MONGO] Connection closed");
    }),
  };
}

// ───────────────────────────── PostgreSQL backend ─────────────────────────────

function createPostgresAdapter() {
  const { Pool } = require("pg");

  const pool = new Pool({
    connectionString: POSTGRES_URL,
    ssl: { rejectUnauthorized: false },
    max: 20,
    min: 2,
    idleTimeoutMillis: 60000,
    connectionTimeoutMillis: 10000,
    keepAlive: true,
    keepAliveInitialDelayMillis: 10000,
  });
  pool.on("error", (error) => {
    log("error", "PostgreSQL pool error: " + error.message);
  });

  const SCHEMA = [
    `CREATE TABLE IF NOT EXISTS messages (
       jid TEXT NOT NULL,
       id TEXT PRIMARY KEY,
       ts BIGINT NOT NULL,
       data BYTEA NOT NULL
     )`,
    "CREATE INDEX IF NOT EXISTS idx_messages_jid ON messages(jid)",
    "CREATE INDEX IF NOT EXISTS idx_messages_ts ON messages(ts)",
    `CREATE TABLE IF NOT EXISTS message_counts (
       chat_id TEXT NOT NULL,
       user_id TEXT NOT NULL,
       count INTEGER DEFAULT 0,
       PRIMARY KEY (chat_id, user_id)
     )`,
    `CREATE TABLE IF NOT EXISTS metadata (
       key TEXT PRIMARY KEY,
       value TEXT
     )`,
    `CREATE TABLE IF NOT EXISTS contacts (
       jid TEXT PRIMARY KEY,
       name TEXT,
       notify TEXT,
       verified_name TEXT,
       ts BIGINT NOT NULL
     )`,
    `CREATE TABLE IF NOT EXISTS chats (
       jid TEXT PRIMARY KEY,
       name TEXT,
       conversation_timestamp BIGINT,
       unread_count INTEGER DEFAULT 0,
       ts BIGINT NOT NULL
     )`,
    `CREATE TABLE IF NOT EXISTS settings (
       chat_id TEXT NOT NULL,
       key TEXT NOT NULL,
       value TEXT,
       ts BIGINT NOT NULL,
       PRIMARY KEY (chat_id, key)
     )`,
  ];

  let initialized = false;
  let initPromise = null;

  /** Creates the tables once (concurrent callers share the same promise). */
  function init() {
    if (initialized) return Promise.resolve();
    if (initPromise) return initPromise;
    initPromise = (async () => {
      try {
        const client = await pool.connect();
        try {
          for (const statement of SCHEMA) await client.query(statement);
          initialized = true;
          log("store", "PostgreSQL connected and tables ready");
        } finally {
          client.release();
        }
      } catch (err) {
        log("error", "PostgreSQL init error: " + err.message);
        initPromise = null;
        throw err;
      }
    })();
    return initPromise;
  }

  /** Runs `work(client)` on a pooled connection (tables are created first). */
  async function withClient(work) {
    await init();
    const client = await pool.connect();
    try {
      return await work(client);
    } finally {
      client.release();
    }
  }

  const g = (what, fallback, fn) => guarded("POSTGRES", what, fallback, fn);

  return {
    init,

    save: g("Save", undefined, (jid, id, message) =>
      withClient((db) =>
        db.query(
          `INSERT INTO messages(jid,id,ts,data) VALUES($1,$2,$3,$4)
           ON CONFLICT (id) DO UPDATE SET data=$4, ts=$3`,
          [jid, id, Date.now(), compress(message)],
        ),
      ),
    ),

    load: g("Load", null, (jid, id) =>
      withClient(async (db) => {
        const result = await db.query("SELECT data FROM messages WHERE jid=$1 AND id=$2", [jid, id]);
        return result.rows[0] ? decompress(result.rows[0].data) : null;
      }),
    ),

    incrementCount: g("Increment count", undefined, (chatId, userId) =>
      withClient((db) =>
        db.query(
          `INSERT INTO message_counts(chat_id, user_id, count) VALUES($1,$2,1)
           ON CONFLICT (chat_id, user_id) DO UPDATE SET count = message_counts.count + 1`,
          [chatId, userId],
        ),
      ),
    ),

    getCount: g("Get count", 0, (chatId, userId) =>
      withClient(async (db) => {
        const result = await db.query(
          "SELECT count FROM message_counts WHERE chat_id=$1 AND user_id=$2",
          [chatId, userId],
        );
        return result.rows[0] ? result.rows[0].count : 0;
      }),
    ),

    getAllCounts: g("Get all counts", emptyCounts, () =>
      withClient(async (db) => {
        const counts = await db.query("SELECT chat_id, user_id, count FROM message_counts");
        const result = {
          isPublic: true,
          messageCount: groupCounts(
            counts.rows.map((r) => ({ chatId: r.chat_id, userId: r.user_id, count: r.count })),
          ),
        };
        const flag = await db.query("SELECT value FROM metadata WHERE key='isPublic'");
        if (flag.rows[0]) result.isPublic = flag.rows[0].value === "true";
        return result;
      }),
    ),

    setPublicMode: g("Set public mode", undefined, (value) =>
      withClient((db) =>
        db.query(
          `INSERT INTO metadata(key, value) VALUES('isPublic', $1)
           ON CONFLICT (key) DO UPDATE SET value=$1`,
          [value.toString()],
        ),
      ),
    ),

    setMetadata: g("Set metadata", undefined, (key, value) =>
      withClient((db) =>
        db.query(
          `INSERT INTO metadata(key, value) VALUES($1, $2)
           ON CONFLICT (key) DO UPDATE SET value=$2`,
          [key, value.toString()],
        ),
      ),
    ),

    getMetadata: g("Get metadata", null, (key) =>
      withClient(async (db) => {
        const result = await db.query("SELECT value FROM metadata WHERE key=$1", [key]);
        return result.rows[0] ? result.rows[0].value : null;
      }),
    ),

    saveContact: g("Save contact", undefined, (jid, contact) =>
      withClient((db) =>
        db.query(
          `INSERT INTO contacts(jid, name, notify, verified_name, ts) VALUES($1, $2, $3, $4, $5)
           ON CONFLICT (jid) DO UPDATE SET name=$2, notify=$3, verified_name=$4, ts=$5`,
          contactValues(jid, contact),
        ),
      ),
    ),

    getContact: g("Get contact", null, (jid) =>
      withClient(async (db) => {
        const result = await db.query("SELECT * FROM contacts WHERE jid=$1", [jid]);
        return result.rows[0] || null;
      }),
    ),

    getAllContacts: g("Get all contacts", emptyMap, () =>
      withClient(async (db) => {
        const result = await db.query("SELECT jid, name, notify FROM contacts");
        return toContactMap(result.rows);
      }),
    ),

    saveChat: g("Save chat", undefined, (jid, chat) =>
      withClient((db) =>
        db.query(
          `INSERT INTO chats(jid, name, conversation_timestamp, unread_count, ts) VALUES($1, $2, $3, $4, $5)
           ON CONFLICT (jid) DO UPDATE SET name=$2, conversation_timestamp=$3, unread_count=$4, ts=$5`,
          chatValues(jid, chat),
        ),
      ),
    ),

    getChat: g("Get chat", null, (jid) =>
      withClient(async (db) => {
        const result = await db.query("SELECT * FROM chats WHERE jid=$1", [jid]);
        return result.rows[0] || null;
      }),
    ),

    getAllChats: g("Get all chats", emptyMap, () =>
      withClient(async (db) => {
        const result = await db.query("SELECT * FROM chats");
        return toChatMap(result.rows, "conversation_timestamp", "unread_count");
      }),
    ),

    deleteChat: g("Delete chat", undefined, (jid) =>
      withClient((db) => db.query("DELETE FROM chats WHERE jid=$1", [jid])),
    ),

    saveSetting: g("Save setting", undefined, (chatId, key, value) =>
      withClient((db) =>
        db.query(
          `INSERT INTO settings(chat_id, key, value, ts) VALUES($1, $2, $3, $4)
           ON CONFLICT (chat_id, key) DO UPDATE SET value=$3, ts=$4`,
          [chatId, key, JSON.stringify(value), Date.now()],
        ),
      ),
    ),

    getSetting: g("Get setting", null, (chatId, key) =>
      withClient(async (db) => {
        const result = await db.query(
          "SELECT value FROM settings WHERE chat_id=$1 AND key=$2",
          [chatId, key],
        );
        return result.rows[0] ? JSON.parse(result.rows[0].value) : null;
      }),
    ),

    getAllSettings: g("Get all settings", emptyMap, (chatId) =>
      withClient(async (db) => {
        const result = await db.query("SELECT key, value FROM settings WHERE chat_id=$1", [chatId]);
        const settings = {};
        for (const row of result.rows) settings[row.key] = JSON.parse(row.value);
        return settings;
      }),
    ),

    cleanup: g("Cleanup", undefined, () =>
      withClient(async (db) => {
        const result = await db.query("DELETE FROM messages WHERE ts < $1", [
          Date.now() - MESSAGE_RETENTION_MS,
        ]);
        if (result.rowCount > 0) {
          console.log("[POSTGRES] Cleaned up " + result.rowCount + " old messages");
        }
      }),
    ),

    close: g("Close", undefined, async () => {
      await pool.end();
      console.log("[POSTGRES] Pool closed");
    }),
  };
}

// ───────────────────────────── MySQL backend ─────────────────────────────

function createMysqlAdapter() {
  const mysql = require("mysql2/promise");

  const MAX_CONNECT_ATTEMPTS = 3;
  const TABLE_OPTIONS = "ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";

  const SCHEMA = [
    `CREATE TABLE IF NOT EXISTS messages (
       jid VARCHAR(255) NOT NULL,
       id VARCHAR(255) PRIMARY KEY,
       ts BIGINT NOT NULL,
       data LONGBLOB NOT NULL,
       INDEX idx_jid (jid),
       INDEX idx_ts (ts)
     ) ${TABLE_OPTIONS}`,
    `CREATE TABLE IF NOT EXISTS message_counts (
       chat_id VARCHAR(255) NOT NULL,
       user_id VARCHAR(255) NOT NULL,
       count INT DEFAULT 0,
       PRIMARY KEY (chat_id, user_id)
     ) ${TABLE_OPTIONS}`,
    `CREATE TABLE IF NOT EXISTS metadata (
       \`key\` VARCHAR(255) PRIMARY KEY,
       value TEXT
     ) ${TABLE_OPTIONS}`,
    `CREATE TABLE IF NOT EXISTS contacts (
       jid VARCHAR(255) PRIMARY KEY,
       name TEXT,
       notify TEXT,
       verified_name TEXT,
       ts BIGINT NOT NULL
     ) ${TABLE_OPTIONS}`,
    `CREATE TABLE IF NOT EXISTS chats (
       jid VARCHAR(255) PRIMARY KEY,
       name TEXT,
       conversation_timestamp BIGINT,
       unread_count INT DEFAULT 0,
       ts BIGINT NOT NULL
     ) ${TABLE_OPTIONS}`,
    `CREATE TABLE IF NOT EXISTS settings (
       chat_id VARCHAR(255) NOT NULL,
       \`key\` VARCHAR(255) NOT NULL,
       value TEXT,
       ts BIGINT NOT NULL,
       PRIMARY KEY (chat_id, \`key\`)
     ) ${TABLE_OPTIONS}`,
  ];

  let connection = null; // the live connection
  let connecting = null; // promise while a connection attempt is in flight
  let attempts = 0;
  let permanentlyFailed = false;

  /** Returns the shared connection, creating it (and the tables) on first use. */
  async function getConn() {
    if (permanentlyFailed) {
      throw new Error("MySQL connection permanently failed after multiple attempts");
    }
    if (connection) return connection;
    if (connecting) return connecting;
    if (attempts >= MAX_CONNECT_ATTEMPTS) {
      permanentlyFailed = true;
      log("error", "MySQL: Max connection attempts reached, disabling MySQL adapter");
      throw new Error("Max MySQL connection attempts reached");
    }
    connecting = (async () => {
      try {
        attempts++;
        connection = await mysql.createConnection(MYSQL_URL);
        for (const statement of SCHEMA) await connection.execute(statement);
        log("store", "MySQL connection established and tables ready");
        return connection;
      } catch (err) {
        log("error", "MySQL connection error: " + err.message);
        connecting = null;
        connection = null;
        throw err;
      }
    })();
    return connecting;
  }

  /** Executes one statement and returns just the rows / result header. */
  async function execute(sql, params) {
    const db = await getConn();
    const [result] = await db.execute(sql, params);
    return result;
  }

  const g = (what, fallback, fn) => guarded("MYSQL", what, fallback, fn);

  return {
    getConn,

    save: g("Save", undefined, async (jid, id, message) => {
      await execute(
        `INSERT INTO messages(jid,id,ts,data) VALUES(?,?,?,?)
         ON DUPLICATE KEY UPDATE data=VALUES(data), ts=VALUES(ts)`,
        [jid, id, Date.now(), compress(message)],
      );
    }),

    load: g("Load", null, async (jid, id) => {
      const rows = await execute("SELECT data FROM messages WHERE jid=? AND id=?", [jid, id]);
      return rows[0] ? decompress(rows[0].data) : null;
    }),

    incrementCount: g("Increment count", undefined, async (chatId, userId) => {
      await execute(
        `INSERT INTO message_counts(chat_id, user_id, count) VALUES(?,?,1)
         ON DUPLICATE KEY UPDATE count = count + 1`,
        [chatId, userId],
      );
    }),

    getCount: g("Get count", 0, async (chatId, userId) => {
      const rows = await execute(
        "SELECT count FROM message_counts WHERE chat_id=? AND user_id=?",
        [chatId, userId],
      );
      return rows[0] ? rows[0].count : 0;
    }),

    getAllCounts: g("Get all counts", emptyCounts, async () => {
      const rows = await execute("SELECT chat_id, user_id, count FROM message_counts");
      const result = {
        isPublic: true,
        messageCount: groupCounts(
          rows.map((r) => ({ chatId: r.chat_id, userId: r.user_id, count: r.count })),
        ),
      };
      const flag = await execute("SELECT value FROM metadata WHERE `key`='isPublic'");
      if (flag[0]) result.isPublic = flag[0].value === "true";
      return result;
    }),

    setPublicMode: g("Set public mode", undefined, async (value) => {
      await execute(
        `INSERT INTO metadata(\`key\`, value) VALUES('isPublic', ?)
         ON DUPLICATE KEY UPDATE value=VALUES(value)`,
        [value.toString()],
      );
    }),

    setMetadata: g("Set metadata", undefined, async (key, value) => {
      await execute(
        `INSERT INTO metadata(\`key\`, value) VALUES(?, ?)
         ON DUPLICATE KEY UPDATE value=VALUES(value)`,
        [key, value.toString()],
      );
    }),

    getMetadata: g("Get metadata", null, async (key) => {
      const rows = await execute("SELECT value FROM metadata WHERE `key`=?", [key]);
      return rows[0] ? rows[0].value : null;
    }),

    saveContact: g("Save contact", undefined, async (jid, contact) => {
      await execute(
        `INSERT INTO contacts(jid, name, notify, verified_name, ts) VALUES(?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), notify=VALUES(notify), verified_name=VALUES(verified_name), ts=VALUES(ts)`,
        contactValues(jid, contact),
      );
    }),

    getContact: g("Get contact", null, async (jid) => {
      const rows = await execute("SELECT * FROM contacts WHERE jid=?", [jid]);
      return rows[0] || null;
    }),

    getAllContacts: g("Get all contacts", emptyMap, async () =>
      toContactMap(await execute("SELECT jid, name, notify FROM contacts")),
    ),

    saveChat: g("Save chat", undefined, async (jid, chat) => {
      await execute(
        `INSERT INTO chats(jid, name, conversation_timestamp, unread_count, ts) VALUES(?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), conversation_timestamp=VALUES(conversation_timestamp), unread_count=VALUES(unread_count), ts=VALUES(ts)`,
        chatValues(jid, chat),
      );
    }),

    getChat: g("Get chat", null, async (jid) => {
      const rows = await execute("SELECT * FROM chats WHERE jid=?", [jid]);
      return rows[0] || null;
    }),

    getAllChats: g("Get all chats", emptyMap, async () =>
      toChatMap(await execute("SELECT * FROM chats"), "conversation_timestamp", "unread_count"),
    ),

    deleteChat: g("Delete chat", undefined, async (jid) => {
      await execute("DELETE FROM chats WHERE jid=?", [jid]);
    }),

    saveSetting: g("Save setting", undefined, async (chatId, key, value) => {
      await execute(
        `INSERT INTO settings(chat_id, \`key\`, value, ts) VALUES(?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE value=VALUES(value), ts=VALUES(ts)`,
        [chatId, key, JSON.stringify(value), Date.now()],
      );
    }),

    getSetting: g("Get setting", null, async (chatId, key) => {
      const rows = await execute("SELECT value FROM settings WHERE chat_id=? AND `key`=?", [chatId, key]);
      return rows[0] ? JSON.parse(rows[0].value) : null;
    }),

    getAllSettings: g("Get all settings", emptyMap, async (chatId) => {
      const rows = await execute("SELECT `key`, value FROM settings WHERE chat_id=?", [chatId]);
      const settings = {};
      for (const row of rows) settings[row.key] = JSON.parse(row.value);
      return settings;
    }),

    cleanup: g("Cleanup", undefined, async () => {
      const result = await execute("DELETE FROM messages WHERE ts < ?", [
        Date.now() - MESSAGE_RETENTION_MS,
      ]);
      if (result.affectedRows > 0) {
        console.log("[MYSQL] Cleaned up " + result.affectedRows + " old messages");
      }
    }),

    close: g("Close", undefined, async () => {
      if (connection) {
        await connection.end();
        connection = null;
        console.log("[MYSQL] Connection closed");
      }
    }),
  };
}

// ───────────────────────────── SQLite backend ─────────────────────────────

function createSqliteAdapter() {
  const Database = require("better-sqlite3");

  const directory = path.dirname(DB_URL);
  if (!fs.existsSync(directory)) fs.mkdirSync(directory, { recursive: true });

  const db = new Database(DB_URL);
  db.pragma("journal_mode = WAL");
  db.pragma("synchronous = NORMAL");
  db.pragma("cache_size = -64000");
  db.pragma("temp_store = MEMORY");

  const SCHEMA = [
    `CREATE TABLE IF NOT EXISTS messages (
       jid TEXT NOT NULL,
       id TEXT PRIMARY KEY,
       ts INTEGER NOT NULL,
       data BLOB NOT NULL
     )`,
    "CREATE INDEX IF NOT EXISTS idx_messages_jid ON messages(jid)",
    "CREATE INDEX IF NOT EXISTS idx_messages_ts ON messages(ts)",
    `CREATE TABLE IF NOT EXISTS message_counts (
       chat_id TEXT NOT NULL,
       user_id TEXT NOT NULL,
       count INTEGER DEFAULT 0,
       PRIMARY KEY (chat_id, user_id)
     )`,
    `CREATE TABLE IF NOT EXISTS metadata (
       key TEXT PRIMARY KEY,
       value TEXT
     )`,
    `CREATE TABLE IF NOT EXISTS contacts (
       jid TEXT PRIMARY KEY,
       name TEXT,
       notify TEXT,
       verified_name TEXT,
       ts INTEGER NOT NULL
     )`,
    `CREATE TABLE IF NOT EXISTS chats (
       jid TEXT PRIMARY KEY,
       name TEXT,
       conversation_timestamp INTEGER,
       unread_count INTEGER DEFAULT 0,
       ts INTEGER NOT NULL
     )`,
    `CREATE TABLE IF NOT EXISTS settings (
       chat_id TEXT NOT NULL,
       key TEXT NOT NULL,
       value TEXT,
       ts INTEGER NOT NULL,
       PRIMARY KEY (chat_id, key)
     )`,
  ];
  for (const statement of SCHEMA) db.prepare(statement).run();

  const sql = {
    insertMessage: db.prepare("INSERT OR REPLACE INTO messages VALUES (?,?,?,?)"),
    selectMessage: db.prepare("SELECT data FROM messages WHERE jid=? AND id=?"),
    deleteOldMessages: db.prepare("DELETE FROM messages WHERE ts < ?"),
    countChatMessages: db.prepare("SELECT COUNT(*) as count FROM messages WHERE jid=?"),
    trimChatMessages: db.prepare(`
      DELETE FROM messages WHERE jid=? AND id IN (
        SELECT id FROM messages WHERE jid=? ORDER BY ts ASC LIMIT ?
      )
    `),
    incrementCount: db.prepare(`
      INSERT INTO message_counts(chat_id, user_id, count) VALUES(?,?,1)
      ON CONFLICT(chat_id, user_id) DO UPDATE SET count = count + 1
    `),
    selectCount: db.prepare("SELECT count FROM message_counts WHERE chat_id=? AND user_id=?"),
    selectAllCounts: db.prepare("SELECT chat_id, user_id, count FROM message_counts"),
    selectPublicFlag: db.prepare("SELECT value FROM metadata WHERE key='isPublic'"),
    upsertPublicFlag: db.prepare("INSERT OR REPLACE INTO metadata(key, value) VALUES('isPublic', ?)"),
    selectMetadata: db.prepare("SELECT value FROM metadata WHERE key=?"),
    upsertMetadata: db.prepare("INSERT OR REPLACE INTO metadata(key, value) VALUES(?, ?)"),
    upsertContact: db.prepare(
      "INSERT OR REPLACE INTO contacts(jid, name, notify, verified_name, ts) VALUES(?, ?, ?, ?, ?)",
    ),
    selectContact: db.prepare("SELECT * FROM contacts WHERE jid=?"),
    selectAllContacts: db.prepare("SELECT jid, name, notify FROM contacts"),
    upsertChat: db.prepare(
      "INSERT OR REPLACE INTO chats(jid, name, conversation_timestamp, unread_count, ts) VALUES(?, ?, ?, ?, ?)",
    ),
    selectChat: db.prepare("SELECT * FROM chats WHERE jid=?"),
    selectAllChats: db.prepare("SELECT * FROM chats"),
    deleteChat: db.prepare("DELETE FROM chats WHERE jid=?"),
    upsertSetting: db.prepare(
      "INSERT OR REPLACE INTO settings(chat_id, key, value, ts) VALUES(?, ?, ?, ?)",
    ),
    selectSetting: db.prepare("SELECT value FROM settings WHERE chat_id=? AND key=?"),
    selectChatSettings: db.prepare("SELECT key, value FROM settings WHERE chat_id=?"),
  };

  const g = (what, fallback, fn) => guarded("SQLITE", what, fallback, fn);

  // NOTE: unlike the other adapters, these methods are synchronous (better-sqlite3 is sync).
  return {
    save: g("Save", undefined, (jid, id, message) => {
      sql.insertMessage.run(jid, id, Date.now(), compress(message));
      const { count } = sql.countChatMessages.get(jid);
      const limit = MAX_MESSAGES_PER_CHAT.sqlite;
      if (count > limit) {
        sql.trimChatMessages.run(jid, jid, count - limit); // drop the oldest overflow
      }
    }),

    load: g("Load", null, (jid, id) => {
      const row = sql.selectMessage.get(jid, id);
      return row ? decompress(row.data) : null;
    }),

    incrementCount: g("Increment count", undefined, (chatId, userId) => {
      sql.incrementCount.run(chatId, userId);
    }),

    getCount: g("Get count", 0, (chatId, userId) => {
      const row = sql.selectCount.get(chatId, userId);
      return row ? row.count : 0;
    }),

    getAllCounts: g("Get all counts", emptyCounts, () => {
      const rows = sql.selectAllCounts.all();
      const result = {
        isPublic: true,
        messageCount: groupCounts(
          rows.map((r) => ({ chatId: r.chat_id, userId: r.user_id, count: r.count })),
        ),
      };
      const flag = sql.selectPublicFlag.get();
      if (flag) result.isPublic = flag.value === "true";
      return result;
    }),

    setPublicMode: g("Set public mode", undefined, (value) => {
      sql.upsertPublicFlag.run(value.toString());
    }),

    setMetadata: g("Set metadata", undefined, (key, value) => {
      sql.upsertMetadata.run(key, value.toString());
    }),

    getMetadata: g("Get metadata", null, (key) => {
      const row = sql.selectMetadata.get(key);
      return row ? row.value : null;
    }),

    saveContact: g("Save contact", undefined, (jid, contact) => {
      sql.upsertContact.run(...contactValues(jid, contact));
    }),

    getContact: g("Get contact", null, (jid) => sql.selectContact.get(jid) || null),

    getAllContacts: g("Get all contacts", emptyMap, () => toContactMap(sql.selectAllContacts.all())),

    saveChat: g("Save chat", undefined, (jid, chat) => {
      sql.upsertChat.run(...chatValues(jid, chat));
    }),

    getChat: g("Get chat", null, (jid) => sql.selectChat.get(jid) || null),

    getAllChats: g("Get all chats", emptyMap, () =>
      toChatMap(sql.selectAllChats.all(), "conversation_timestamp", "unread_count"),
    ),

    deleteChat: g("Delete chat", undefined, (jid) => {
      sql.deleteChat.run(jid);
    }),

    saveSetting: g("Save setting", undefined, (chatId, key, value) => {
      sql.upsertSetting.run(chatId, key, JSON.stringify(value), Date.now());
    }),

    getSetting: g("Get setting", null, (chatId, key) => {
      const row = sql.selectSetting.get(chatId, key);
      return row ? JSON.parse(row.value) : null;
    }),

    getAllSettings: g("Get all settings", emptyMap, (chatId) => {
      const settings = {};
      for (const row of sql.selectChatSettings.all(chatId)) settings[row.key] = JSON.parse(row.value);
      return settings;
    }),

    cleanup: g("Cleanup", undefined, () => {
      const result = sql.deleteOldMessages.run(Date.now() - MESSAGE_RETENTION_MS);
      if (result.changes > 0) {
        console.log("[SQLITE] Cleaned up " + result.changes + " old messages");
      }
    }),

    close: g("Close", undefined, () => {
      db.close();
      console.log("[SQLITE] Database closed");
    }),
  };
}

// ───────────────────────────── backend selection ─────────────────────────────

/** Tried in order; the first one that initialises becomes the active backend. */
const BACKENDS = [
  {
    name: "mongo",
    url: MONGO_URL,
    label: "MongoDB",
    create: createMongoAdapter,
    banner: () => "MongoDB enabled - Unlimited storage with persistence",
  },
  {
    name: "postgres",
    url: POSTGRES_URL,
    label: "PostgreSQL",
    create: createPostgresAdapter,
    banner: () => "PostgreSQL enabled - Unlimited storage with persistence",
  },
  {
    name: "mysql",
    url: MYSQL_URL,
    label: "MySQL",
    create: createMysqlAdapter,
    banner: () => "MySQL enabled - Unlimited storage with persistence",
  },
  {
    name: "sqlite",
    url: DB_URL,
    label: "SQLite",
    create: createSqliteAdapter,
    banner: () => "SQLite enabled - Max " + MAX_MESSAGES_PER_CHAT.sqlite + " messages per chat with persistence",
    onFailure: () => log("info", "Falling back to memory + JSON file storage"),
  },
];

let backendName = "memory"; // "memory" | "mongo" | "postgres" | "mysql" | "sqlite"
let backend = null; // the adapter, or null while in memory mode

for (const candidate of BACKENDS) {
  if (!candidate.url) continue;
  try {
    backend = candidate.create();
    backendName = candidate.name;
    log("store", candidate.banner());
    break;
  } catch (err) {
    backend = null;
    backendName = "memory";
    log("warning", candidate.label + " initialization failed: " + err.message);
    if (candidate.onFailure) candidate.onFailure();
  }
}

if (backendName === "memory") {
  log("store", "Using JSON - Max " + MAX_MESSAGES_PER_CHAT.memory + " messages per chat");
}

const isMemory = () => backendName === "memory";

// ───────────────────────────── the store ─────────────────────────────

const store = {
  messages: {}, // memory mode only: { chatJid: [message, ...] }
  contacts: {},
  chats: {},
  messageCount: {}, // memory mode only: { chatJid: { userJid: count } }
  isPublic: true,
  botMode: "public",

  /** Loads contacts/chats/bot mode (from the database, or from the JSON file in memory mode). */
  async readFromFile(filePath = STORE_FILE) {
    try {
      if (!isMemory()) {
        const contacts = await backend.getAllContacts();
        const chats = await backend.getAllChats();
        const botMode = await this.getBotMode();
        this.contacts = contacts;
        this.chats = chats;
        this.botMode = botMode;
      } else if (fs.existsSync(filePath)) {
        const saved = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        this.contacts = saved.contacts || {};
        this.chats = saved.chats || {};
        this.botMode = saved.botMode || "public";
        this.messages = saved.messages || {};
        this.cleanupData();
      }
    } catch (err) {
      console.warn("[STORE] Failed to read store file:", err.message);
    }
    await this.loadMessageCounts();
  },

  /** Memory mode only: writes contacts/chats/messages to the JSON file. */
  async writeToFile(filePath = STORE_FILE) {
    try {
      if (!isMemory()) return;
      const snapshot = {
        contacts: this.contacts,
        chats: this.chats,
        botMode: this.botMode || "public",
        messages: this.messages,
      };
      fs.writeFileSync(filePath, JSON.stringify(snapshot, null, 2));
    } catch (err) {
      console.warn("[STORE] Failed to write store file:", err.message);
    }
    await this.saveMessageCounts();
  },

  async loadMessageCounts() {
    if (!isMemory()) return;
    try {
      if (fs.existsSync(MESSAGE_COUNT_FILE)) {
        const saved = JSON.parse(fs.readFileSync(MESSAGE_COUNT_FILE, "utf-8"));
        this.messageCount = saved.messageCount || saved; // older files were just the counts map
        this.isPublic = typeof saved.isPublic === "boolean" ? saved.isPublic : true;
      }
    } catch (err) {
      console.warn("[STORE] Failed to read message count file:", err.message);
    }
  },

  async saveMessageCounts() {
    if (!isMemory()) return;
    try {
      const directory = path.dirname(MESSAGE_COUNT_FILE);
      if (!fs.existsSync(directory)) fs.mkdirSync(directory, { recursive: true });
      const snapshot = { isPublic: this.isPublic, messageCount: this.messageCount };
      fs.writeFileSync(MESSAGE_COUNT_FILE, JSON.stringify(snapshot, null, 2));
    } catch (err) {
      console.warn("[STORE] Failed to write message count file:", err.message);
    }
  },

  /** Trims every chat to the memory cap and strips message arrays that Baileys put on chats. */
  cleanupData() {
    if (this.messages && isMemory()) {
      for (const chatId of Object.keys(this.messages)) {
        const entry = this.messages[chatId];
        if (typeof entry === "object" && !Array.isArray(entry)) {
          // older files stored { messageId: message }: convert to an array
          this.messages[chatId] = Object.values(entry).slice(-MEMORY_MESSAGE_CAP);
        } else if (Array.isArray(entry) && entry.length > MEMORY_MESSAGE_CAP) {
          this.messages[chatId] = entry.slice(-MEMORY_MESSAGE_CAP);
        }
      }
    }
    if (this.chats) {
      for (const chatId of Object.keys(this.chats)) {
        if (this.chats[chatId].messages) delete this.chats[chatId].messages;
      }
    }
  },

  /** Subscribes to the Baileys socket events the store needs. */
  bind(sock) {
    const saveContacts = async (contacts) => {
      for (const contact of contacts) {
        if (!contact.id) continue;
        const entry = {
          id: contact.id,
          name: contact.notify || contact.name || contact.verifiedName || "",
          notify: contact.notify,
          verifiedName: contact.verifiedName,
        };
        if (isMemory()) {
          this.contacts[contact.id] = entry;
        } else {
          try {
            await backend.saveContact(contact.id, entry);
          } catch (err) {
            console.error("[STORE] Failed to save contact:", err.message);
          }
        }
      }
    };

    sock.on("messages.upsert", async ({ messages }) => {
      for (const msg of messages) {
        if (!msg.key?.remoteJid) continue;
        const chatId = msg.key.remoteJid;
        const slim = slimMessage(msg);
        if (isMemory()) {
          this.messages[chatId] = this.messages[chatId] || [];
          this.messages[chatId].push(slim);
          if (this.messages[chatId].length > MEMORY_MESSAGE_CAP) {
            this.messages[chatId] = this.messages[chatId].slice(-MEMORY_MESSAGE_CAP);
          }
        } else {
          try {
            await backend.save(chatId, msg.key.id, slim);
          } catch (err) {
            console.error("[STORE] Failed to save message " + msg.key.id + ":", err.message);
          }
        }
      }
    });

    sock.on("contacts.update", saveContacts);
    sock.on("contacts.set", saveContacts);

    sock.on("chats.set", async (chats) => {
      for (const chat of chats) {
        if (!chat.id) continue;
        const entry = {
          id: chat.id,
          name: chat.name || chat.subject || "",
          conversationTimestamp: chat.conversationTimestamp,
          unreadCount: chat.unreadCount || 0,
        };
        if (isMemory()) {
          this.chats[chat.id] = entry;
        } else {
          try {
            await backend.saveChat(chat.id, entry);
          } catch (err) {
            console.error("[STORE] Failed to save chat:", err.message);
          }
        }
      }
    });

    sock.on("chats.update", async (updates) => {
      for (const update of updates) {
        if (!update.id) continue;
        if (isMemory()) {
          const existing = this.chats[update.id] || {};
          this.chats[update.id] = {
            id: update.id,
            name: update.name || update.subject || existing.name || "",
            conversationTimestamp: update.conversationTimestamp || existing.conversationTimestamp,
            unreadCount: update.unreadCount !== undefined ? update.unreadCount : existing.unreadCount,
          };
        } else {
          try {
            // database rows use snake_case column names
            const existing = (await backend.getChat(update.id)) || {};
            await backend.saveChat(update.id, {
              id: update.id,
              name: update.name || update.subject || existing.name || "",
              conversationTimestamp: update.conversationTimestamp || existing.conversation_timestamp,
              unreadCount: update.unreadCount !== undefined ? update.unreadCount : existing.unread_count,
            });
          } catch (err) {
            console.error("[STORE] Failed to update chat:", err.message);
          }
        }
      }
    });

    sock.on("chats.delete", async (chatIds) => {
      for (const chatId of chatIds) {
        if (isMemory()) {
          delete this.chats[chatId];
          delete this.messages[chatId];
        } else {
          try {
            await backend.deleteChat(chatId);
          } catch (err) {
            console.error("[STORE] Failed to delete chat:", err.message);
          }
        }
      }
    });
  },

  async loadMessage(chatId, messageId) {
    if (isMemory()) {
      return this.messages[chatId]?.find((msg) => msg.key.id === messageId) || null;
    }
    try {
      return await backend.load(chatId, messageId);
    } catch (err) {
      console.error("[STORE] Failed to load message " + messageId + ":", err.message);
      return null;
    }
  },

  // In memory mode settings live in ./data/<key>.json (the chatId is not part of the file name).

  async saveSetting(chatId, key, value) {
    if (isMemory()) {
      if (!fs.existsSync(SETTINGS_DIR)) fs.mkdirSync(SETTINGS_DIR, { recursive: true });
      const file = path.join(SETTINGS_DIR, key + ".json");
      try {
        fs.writeFileSync(file, JSON.stringify(value, null, 2));
      } catch (err) {
        console.error("[STORE] Failed to save setting " + key + ":", err.message);
      }
    } else {
      try {
        await backend.saveSetting(chatId, key, value);
      } catch (err) {
        console.error("[STORE] Failed to save setting " + key + ":", err.message);
      }
    }
  },

  async getSetting(chatId, key) {
    if (isMemory()) {
      const file = path.join(SETTINGS_DIR, key + ".json");
      try {
        if (!fs.existsSync(file)) return null;
        const saved = JSON.parse(fs.readFileSync(file, "utf-8"));
        if (saved.enabled !== undefined) return saved; // a plain { enabled, ... } setting
        if (saved[chatId] !== undefined) return saved[chatId]; // per-chat settings file
        if (typeof saved === "object" && saved !== null && !Array.isArray(saved) && Object.keys(saved).length > 0) {
          return saved;
        }
        return null;
      } catch (err) {
        console.error("[STORE] Failed to get setting " + key + ":", err.message);
        return null;
      }
    }
    try {
      return await backend.getSetting(chatId, key);
    } catch (err) {
      console.error("[STORE] Failed to get setting " + key + ":", err.message);
      return null;
    }
  },

  async getAllSettings(chatId) {
    if (isMemory()) {
      const settings = {};
      try {
        if (fs.existsSync(SETTINGS_DIR)) {
          const files = fs.readdirSync(SETTINGS_DIR).filter((name) => name.endsWith(".json"));
          for (const fileName of files) {
            const key = path.basename(fileName, ".json");
            if (key === "messageCount" || key === "owner") continue;
            const saved = JSON.parse(fs.readFileSync(path.join(SETTINGS_DIR, fileName), "utf-8"));
            if (saved[chatId]) settings[key] = saved[chatId];
          }
        }
        return settings;
      } catch (err) {
        console.error("[STORE] Failed to get all settings:", err.message);
        return {};
      }
    }
    try {
      return await backend.getAllSettings(chatId);
    } catch (err) {
      console.error("[STORE] Failed to get all settings:", err.message);
      return {};
    }
  },

  async setBotMode(mode) {
    if (!BOT_MODES.includes(mode)) {
      console.warn("[STORE] Invalid mode: " + mode + ", defaulting to public");
      mode = "public";
    }
    if (isMemory()) {
      this.botMode = mode;
    } else {
      try {
        await backend.setMetadata("botMode", mode);
      } catch (err) {
        console.error("[STORE] Failed to set bot mode:", err.message);
      }
    }
  },

  async getBotMode() {
    if (isMemory()) return this.botMode || "public";
    try {
      return (await backend.getMetadata("botMode")) || "public";
    } catch (err) {
      console.error("[STORE] Failed to get bot mode:", err.message);
      return "public";
    }
  },

  async incrementMessageCount(chatId, userId) {
    if (isMemory()) {
      if (!this.messageCount[chatId]) this.messageCount[chatId] = {};
      if (!this.messageCount[chatId][userId]) this.messageCount[chatId][userId] = 0;
      this.messageCount[chatId][userId]++;
    } else {
      try {
        await backend.incrementCount(chatId, userId);
      } catch (err) {
        console.error("[STORE] Failed to increment count for " + userId + ":", err.message);
      }
    }
  },

  async getMessageCount(chatId, userId) {
    if (isMemory()) return this.messageCount[chatId]?.[userId] || 0;
    try {
      return await backend.getCount(chatId, userId);
    } catch (err) {
      console.error("[STORE] Failed to get count for " + userId + ":", err.message);
      return 0;
    }
  },

  async getAllMessageCounts() {
    if (isMemory()) return { isPublic: this.isPublic, messageCount: this.messageCount };
    try {
      return await backend.getAllCounts();
    } catch (err) {
      console.error("[STORE] Failed to get all counts:", err.message);
      return { isPublic: true, messageCount: {} };
    }
  },

  async setPublicMode(isPublic) {
    if (isMemory()) {
      this.isPublic = isPublic;
    } else {
      try {
        await backend.setPublicMode(isPublic);
      } catch (err) {
        console.error("[STORE] Failed to set public mode:", err.message);
      }
    }
  },

  async getPublicMode() {
    if (isMemory()) return this.isPublic;
    try {
      return (await backend.getAllCounts()).isPublic;
    } catch (err) {
      console.error("[STORE] Failed to get public mode:", err.message);
      return true;
    }
  },

  getStats() {
    let messageTotal = 0;
    let messageCountTotal = 0;
    if (isMemory()) {
      for (const chatMessages of Object.values(this.messages)) {
        if (Array.isArray(chatMessages)) messageTotal += chatMessages.length;
      }
      for (const perUser of Object.values(this.messageCount)) {
        if (typeof perUser === "object") messageCountTotal += Object.keys(perUser).length;
      }
    }
    const maxPerChat = MAX_MESSAGES_PER_CHAT[backendName];
    return {
      backend: backendName,
      messages: isMemory() ? messageTotal : "stored in database",
      contacts: Object.keys(this.contacts).length,
      chats: Object.keys(this.chats).length,
      messageCounts: isMemory() ? messageCountTotal : "stored in database",
      // NOTE: in memory mode this reports the default (20), not the configured maxStoreMessages
      maxMessagesPerChat: maxPerChat === Infinity ? "unlimited" : maxPerChat,
      isPublic: this.isPublic,
      botMode: this.botMode,
    };
  },
};

// ───────────────────────────── background jobs ─────────────────────────────

let dbCleanupTimer = null;

if (!isMemory()) {
  const runCleanup = (label) => {
    if (backend.cleanup) {
      Promise.resolve(backend.cleanup()).catch((err) => console.error("[STORE] " + label + " cleanup error:", err));
    }
  };
  setTimeout(() => runCleanup("Initial"), DB_FIRST_CLEANUP_DELAY_MS);
  dbCleanupTimer = setInterval(() => runCleanup("Periodic"), DB_CLEANUP_INTERVAL_MS);
} else {
  setInterval(() => {
    store.writeToFile();
  }, MEMORY_SAVE_INTERVAL_MS);
}

// Baileys sometimes attaches whole message lists to chats: drop them to keep memory small
setInterval(() => {
  if (!store.chats) return;
  let stripped = 0;
  for (const chatId of Object.keys(store.chats)) {
    if (store.chats[chatId].messages) {
      delete store.chats[chatId].messages;
      stripped++;
    }
  }
  if (stripped > 0) console.log("[STORE] Cleaned messages from " + stripped + " chats");
}, CHAT_MESSAGES_STRIP_INTERVAL_MS);

// ───────────────────────────── shutdown handling ─────────────────────────────

async function shutdown(signal) {
  console.log("[STORE] Received " + signal + ", shutting down gracefully...");
  if (dbCleanupTimer) {
    clearInterval(dbCleanupTimer);
    dbCleanupTimer = null;
  }
  if (isMemory()) {
    store.writeToFile();
  } else if (backend.close) {
    try {
      await backend.close();
    } catch (err) {
      console.error("[STORE] Error during shutdown:", err.message);
    }
  }
  console.log("[STORE] Shutdown complete");
}

process.on("SIGINT", async () => {
  await shutdown("SIGINT");
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await shutdown("SIGTERM");
  process.exit(0);
});

process.on("beforeExit", async () => {
  if (isMemory()) store.writeToFile();
});

// NOTE: this keeps the process alive after an uncaught exception (it only logs and saves)
process.on("uncaughtException", (error) => {
  console.error("[STORE] Uncaught exception:", error);
  if (isMemory()) store.writeToFile();
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("[STORE] Unhandled rejection at:", promise, "reason:", reason);
});

module.exports = store;
