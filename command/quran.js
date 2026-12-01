// Powered by Mr Frank
const axios = require("axios");
const text = "https://api.alquran.cloud/v1";
const options = {
  1: "Al-Fatihah",
  2: "Al-Baqarah",
  3: "Ali Imran",
  4: "An-Nisa",
  5: "Al-Maidah",
  6: "Al-Anam",
  7: "Al-Araf",
  8: "Al-Anfal",
  9: "At-Tawbah",
  10: "Yunus",
  11: "Hud",
  12: "Yusuf",
  13: "Ar-Rad",
  14: "Ibrahim",
  15: "Al-Hijr",
  16: "An-Nahl",
  17: "Al-Isra",
  18: "Al-Kahf",
  19: "Maryam",
  20: "Ta-Ha",
  21: "Al-Anbiya",
  22: "Al-Hajj",
  23: "Al-Muminun",
  24: "An-Nur",
  25: "Al-Furqan",
  26: "Ash-Shuara",
  27: "An-Naml",
  28: "Al-Qasas",
  29: "Al-Ankabut",
  30: "Ar-Rum",
  31: "Luqman",
  32: "As-Sajdah",
  33: "Al-Ahzab",
  34: "Saba",
  35: "Fatir",
  36: "Ya-Sin",
  37: "As-Saffat",
  38: "Sad",
  39: "Az-Zumar",
  40: "Ghafir",
  41: "Fussilat",
  42: "Ash-Shura",
  43: "Az-Zukhruf",
  44: "Ad-Dukhan",
  45: "Al-Jathiyah",
  46: "Al-Ahqaf",
  47: "Muhammad",
  48: "Al-Fath",
  49: "Al-Hujurat",
  50: "Qaf",
  51: "Adh-Dhariyat",
  52: "At-Tur",
  53: "An-Najm",
  54: "Al-Qamar",
  55: "Ar-Rahman",
  56: "Al-Waqiah",
  57: "Al-Hadid",
  58: "Al-Mujadila",
  59: "Al-Hashr",
  60: "Al-Mumtahanah",
  61: "As-Saf",
  62: "Al-Jumuah",
  63: "Al-Munafiqun",
  64: "At-Taghabun",
  65: "At-Talaq",
  66: "At-Tahrim",
  67: "Al-Mulk",
  68: "Al-Qalam",
  69: "Al-Haqqah",
  70: "Al-Maarij",
  71: "Nuh",
  72: "Al-Jinn",
  73: "Al-Muzzammil",
  74: "Al-Muddaththir",
  75: "Al-Qiyamah",
  76: "Al-Insan",
  77: "Al-Mursalat",
  78: "An-Naba",
  79: "An-Naziat",
  80: "Abasa",
  81: "At-Takwir",
  82: "Al-Infitar",
  83: "Al-Mutaffifin",
  84: "Al-Inshiqaq",
  85: "Al-Buruj",
  86: "At-Tariq",
  87: "Al-Ala",
  88: "Al-Ghashiyah",
  89: "Al-Fajr",
  90: "Al-Balad",
  91: "Ash-Shams",
  92: "Al-Layl",
  93: "Ad-Duha",
  94: "Ash-Sharh",
  95: "At-Tin",
  96: "Al-Alaq",
  97: "Al-Qadr",
  98: "Al-Bayyinah",
  99: "Az-Zalzalah",
  100: "Al-Adiyat",
  101: "Al-Qariah",
  102: "At-Takathur",
  103: "Al-Asr",
  104: "Al-Humazah",
  105: "Al-Fil",
  106: "Quraysh",
  107: "Al-Maun",
  108: "Al-Kawthar",
  109: "Al-Kafirun",
  110: "An-Nasr",
  111: "Al-Masad",
  112: "Al-Ikhlas",
  113: "Al-Falaq",
  114: "An-Nas",
};
module.exports = {
  command: "quran",
  aliases: ["quranverse", "ayah", "surah"],
  category: "info",
  description: "Search Quran verses by surah:ayah or keyword",
  usage: ".quran 1:1\n.quran 2:255\n.quran mercy",
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "📖 *Quran*\n\n*By Surah:Ayah:*\n`.quran 1:1` — Al-Fatihah, verse 1\n`.quran 2:255` — Ayat Al-Kursi\n`.quran 36:1` — Ya-Sin, verse 1\n\n*By keyword:*\n`.quran mercy`\n`.quran patience`\n`.quran paradise`\n\n*Full Surah:*\n`.surah 1` — Al-Fatihah\n`.surah 112` — Al-Ikhlas",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    try {
      if (/^\d+:\d+$/.test(trimmed)) {
        const [item, item2] = trimmed.split(":");
        const [item3, item4] = await Promise.all([
          axios.get(text + "/ayah/" + trimmed + "/quran-uthmani"),
          axios.get(text + "/ayah/" + trimmed + "/en.asad"),
        ]);
        const data = item3.data.data;
        const data2 = item4.data.data;
        const englishName = options[parseInt(item, 10)] || data.surah?.englishName;
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "📖 *Surah " +
              englishName +
              " — Ayah " +
              item2 +
              "*\n\n" +
              ("*Arabic:*\n" + data.text + "\n\n") +
              ("*Translation (Asad):*\n_" + data2.text + "_\n\n") +
              ("📍 Surah: " +
                item +
                " | Ayah: " +
                item2 +
                " | Juz: " +
                data.juz +
                " | Page: " +
                data.page),
            ...channelInfo,
          },
          sendOptions,
        );
      } else if (/^\d+$/.test(trimmed) || trimmed.toLowerCase().startsWith("surah")) {
        const cleanNumber = trimmed.replace(/[^0-9]/g, "") || "1";
        const cached = await axios.get(text + "/surah/" + cleanNumber + "/en.asad");
        const data = cached.data.data;
        const cached2 = await axios.get(text + "/surah/" + cleanNumber + "/quran-uthmani");
        const data2 = cached2.data.data;
        const joined = data.ayahs
          .slice(0, 7)
          .map(
            (item, item2) =>
              "*" +
              (item2 + 1) +
              ".* " +
              (data2.ayahs[item2]?.text || "") +
              "\n_" +
              item.text +
              "_",
          )
          .join("\n\n");
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "📖 *Surah " +
              data.englishName +
              " (" +
              data.name +
              ")*\n" +
              ("_" +
                data.englishNameTranslation +
                "_ — " +
                data.numberOfAyahs +
                " verses — " +
                data.revelationType +
                "\n\n") +
              (joined + "\n\n") +
              ("_Showing first 7 of " + data.numberOfAyahs + " verses_\n") +
              ("Use `.quran " + cleanNumber + ":8` for more"),
            ...channelInfo,
          },
          sendOptions,
        );
      } else {
        const cached = await axios.get(text + "/search/" + encodeURIComponent(trimmed) + "/all/en");
        const items = cached.data.data?.matches || [];
        if (!items.length) {
          const content = {
            text: "❌ No verses found for: *" + trimmed + "*",
            ...channelInfo,
          };
          const sendOptions = {
            quoted,
          };
          return await sock.sendMessage(chatId, content, sendOptions);
        }
        const sliceResult = items.slice(0, 5);
        const joined = sliceResult
          .map((item) => {
            const englishName = options[item.surah?.number] || item.surah?.englishName;
            return (
              "📍 *" +
              englishName +
              " " +
              item.surah?.number +
              ":" +
              item.numberInSurah +
              "*\n_" +
              item.text +
              "_"
            );
          })
          .join("\n\n");
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              '📖 *Quran Search: "' +
              trimmed +
              '"*\n' +
              ("Found " + items.length + " results (showing top 5)\n\n") +
              joined,
            ...channelInfo,
          },
          sendOptions,
        );
      }
    } catch (err) {
      const content = {
        text: "❌ Failed: " + err.message,
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
