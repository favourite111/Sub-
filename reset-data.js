// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const joinedPath = path.join(process.cwd(), "data");
const options = {
  "autoStatus.json": {
    enabled: false,
  },
  "autoread.json": {
    enabled: false,
  },
  "autotyping.json": {
    enabled: false,
  },
  "pmblocker.json": {
    enabled: false,
  },
  "anticall.json": {
    enabled: false,
  },
  "stealthMode.json": {
    enabled: false,
  },
  "autoBio.json": {
    enabled: false,
    customBio: null,
  },
  "autoReaction.json": {
    enabled: false,
  },
  "messageCount.json": {
    isPublic: true,
    messageCount: {},
  },
  "userGroupData.json": {
    users: [],
    groups: [],
    antilink: {},
    antibadword: {},
    warnings: {},
    sudo: [],
    welcome: {},
    goodbye: {},
    chatbot: {},
    autoReaction: false,
  },
  "banned.json": [],
  "warnings.json": {},
  "notes.json": {},
  "owner.json": [],
  "premium.json": [],
  "autoAi.json": {},
  "antidelete.json": {
    enabled: false,
  },
  "antilink.json": {},
  "antibadword.json": {},
  "antispam.json": {
    groups: {},
  },
  "autoreplies.json": {
    enabled: true,
    replies: [],
  },
  "schedules.json": [],
  "polls.json": {
    polls: [],
  },
  "baileys_store.json": {},
};
if (!fs.existsSync(joinedPath)) {
  fs.mkdirSync(joinedPath, {
    recursive: true,
  });
}
for (const [item, item2] of Object.entries(options)) {
  const joinedPath2 = path.join(joinedPath, item);
  fs.writeFileSync(joinedPath2, JSON.stringify(item2, null, 2));
  console.log("✅ Reset: " + item);
}
console.log("\n✅ All data files reset to defaults!");
