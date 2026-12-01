// Powered by Mr Frank
const options = {
  name: "Jakarta",
  country: "Indonesia",
  lat: -6.2088,
  lon: 106.8456,
  flag: "🇮🇩",
};
const options2 = {
  name: "London",
  country: "UK",
  lat: 51.5074,
  lon: -0.1278,
  flag: "🇬🇧",
};
const options3 = {
  name: "Madrid",
  country: "Spain",
  lat: 40.4168,
  lon: -3.7038,
  flag: "🇪🇸",
};
const options4 = {
  name: "New York",
  country: "USA",
  lat: 40.7128,
  lon: -74.006,
  flag: "🇺🇸",
};
const options5 = {
  name: "Los Angeles",
  country: "USA",
  lat: 34.0522,
  lon: -118.2437,
  flag: "🇺🇸",
};
const options6 = {
  name: "Chicago",
  country: "USA",
  lat: 41.8781,
  lon: -87.6298,
  flag: "🇺🇸",
};
const options7 = {
  name: "Toronto",
  country: "Canada",
  lat: 43.6532,
  lon: -79.3832,
  flag: "🇨🇦",
};
const options8 = {
  name: "São Paulo",
  country: "Brazil",
  lat: -23.5505,
  lon: -46.6333,
  flag: "🇧🇷",
};
const options9 = {
  name: "Buenos Aires",
  country: "Argentina",
  lat: -34.6037,
  lon: -58.3816,
  flag: "🇦🇷",
};
const options10 = {
  name: "Nairobi",
  country: "Kenya",
  lat: -1.2921,
  lon: 36.8219,
  flag: "🇰🇪",
};
const options11 = {
  name: "Johannesburg",
  country: "South Africa",
  lat: -26.2041,
  lon: 28.0473,
  flag: "🇿🇦",
};
const options12 = {
  name: "Sydney",
  country: "Australia",
  lat: -33.8688,
  lon: 151.2093,
  flag: "🇦🇺",
};
const options13 = {
  name: "Melbourne",
  country: "Australia",
  lat: -37.8136,
  lon: 144.9631,
  flag: "🇦🇺",
};
const options14 = {
  karachi: {
    name: "Karachi",
    country: "Pakistan",
    lat: 24.8607,
    lon: 67.0011,
    flag: "🇵🇰",
  },
  lahore: {
    name: "Lahore",
    country: "Pakistan",
    lat: 31.5204,
    lon: 74.3587,
    flag: "🇵🇰",
  },
  islamabad: {
    name: "Islamabad",
    country: "Pakistan",
    lat: 33.6844,
    lon: 73.0479,
    flag: "🇵🇰",
  },
  rawalpindi: {
    name: "Rawalpindi",
    country: "Pakistan",
    lat: 33.5651,
    lon: 73.0169,
    flag: "🇵🇰",
  },
  faisalabad: {
    name: "Faisalabad",
    country: "Pakistan",
    lat: 31.4504,
    lon: 73.135,
    flag: "🇵🇰",
  },
  peshawar: {
    name: "Peshawar",
    country: "Pakistan",
    lat: 34.0151,
    lon: 71.5249,
    flag: "🇵🇰",
  },
  quetta: {
    name: "Quetta",
    country: "Pakistan",
    lat: 30.1798,
    lon: 66.975,
    flag: "🇵🇰",
  },
  multan: {
    name: "Multan",
    country: "Pakistan",
    lat: 30.1575,
    lon: 71.5249,
    flag: "🇵🇰",
  },
  hyderabad: {
    name: "Hyderabad",
    country: "Pakistan",
    lat: 25.396,
    lon: 68.3578,
    flag: "🇵🇰",
  },
  gujranwala: {
    name: "Gujranwala",
    country: "Pakistan",
    lat: 32.1877,
    lon: 74.1945,
    flag: "🇵🇰",
  },
  mumbai: {
    name: "Mumbai",
    country: "India",
    lat: 19.076,
    lon: 72.8777,
    flag: "🇮🇳",
  },
  delhi: {
    name: "New Delhi",
    country: "India",
    lat: 28.6139,
    lon: 77.209,
    flag: "🇮🇳",
  },
  bangalore: {
    name: "Bangalore",
    country: "India",
    lat: 12.9716,
    lon: 77.5946,
    flag: "🇮🇳",
  },
  chennai: {
    name: "Chennai",
    country: "India",
    lat: 13.0827,
    lon: 80.2707,
    flag: "🇮🇳",
  },
  kolkata: {
    name: "Kolkata",
    country: "India",
    lat: 22.5726,
    lon: 88.3639,
    flag: "🇮🇳",
  },
  hyderabadin: {
    name: "Hyderabad (IN)",
    country: "India",
    lat: 17.385,
    lon: 78.4867,
    flag: "🇮🇳",
  },
  dubai: {
    name: "Dubai",
    country: "UAE",
    lat: 25.2048,
    lon: 55.2708,
    flag: "🇦🇪",
  },
  abudhabi: {
    name: "Abu Dhabi",
    country: "UAE",
    lat: 24.4539,
    lon: 54.3773,
    flag: "🇦🇪",
  },
  riyadh: {
    name: "Riyadh",
    country: "Saudi Arabia",
    lat: 24.7136,
    lon: 46.6753,
    flag: "🇸🇦",
  },
  jeddah: {
    name: "Jeddah",
    country: "Saudi Arabia",
    lat: 21.3891,
    lon: 39.8579,
    flag: "🇸🇦",
  },
  mecca: {
    name: "Mecca",
    country: "Saudi Arabia",
    lat: 21.3891,
    lon: 39.8579,
    flag: "🇸🇦",
  },
  medina: {
    name: "Medina",
    country: "Saudi Arabia",
    lat: 24.5247,
    lon: 39.5692,
    flag: "🇸🇦",
  },
  kuwait: {
    name: "Kuwait City",
    country: "Kuwait",
    lat: 29.3759,
    lon: 47.9774,
    flag: "🇰🇼",
  },
  doha: {
    name: "Doha",
    country: "Qatar",
    lat: 25.2854,
    lon: 51.531,
    flag: "🇶🇦",
  },
  muscat: {
    name: "Muscat",
    country: "Oman",
    lat: 23.588,
    lon: 58.3829,
    flag: "🇴🇲",
  },
  manama: {
    name: "Manama",
    country: "Bahrain",
    lat: 26.2235,
    lon: 50.5876,
    flag: "🇧🇭",
  },
  tehran: {
    name: "Tehran",
    country: "Iran",
    lat: 35.6892,
    lon: 51.389,
    flag: "🇮🇷",
  },
  beijing: {
    name: "Beijing",
    country: "China",
    lat: 39.9042,
    lon: 116.4074,
    flag: "🇨🇳",
  },
  shanghai: {
    name: "Shanghai",
    country: "China",
    lat: 31.2304,
    lon: 121.4737,
    flag: "🇨🇳",
  },
  tokyo: {
    name: "Tokyo",
    country: "Japan",
    lat: 35.6762,
    lon: 139.6503,
    flag: "🇯🇵",
  },
  seoul: {
    name: "Seoul",
    country: "South Korea",
    lat: 37.5665,
    lon: 126.978,
    flag: "🇰🇷",
  },
  bangkok: {
    name: "Bangkok",
    country: "Thailand",
    lat: 13.7563,
    lon: 100.5018,
    flag: "🇹🇭",
  },
  singapore: {
    name: "Singapore",
    country: "Singapore",
    lat: 1.3521,
    lon: 103.8198,
    flag: "🇸🇬",
  },
  kualalumpur: {
    name: "Kuala Lumpur",
    country: "Malaysia",
    lat: 3.139,
    lon: 101.6869,
    flag: "🇲🇾",
  },
  jakarta: options,
  manila: {
    name: "Manila",
    country: "Philippines",
    lat: 14.5995,
    lon: 120.9842,
    flag: "🇵🇭",
  },
  dhaka: {
    name: "Dhaka",
    country: "Bangladesh",
    lat: 23.8103,
    lon: 90.4125,
    flag: "🇧🇩",
  },
  colombo: {
    name: "Colombo",
    country: "Sri Lanka",
    lat: 6.9271,
    lon: 79.8612,
    flag: "🇱🇰",
  },
  kathmandu: {
    name: "Kathmandu",
    country: "Nepal",
    lat: 27.7172,
    lon: 85.324,
    flag: "🇳🇵",
  },
  kabul: {
    name: "Kabul",
    country: "Afghanistan",
    lat: 34.5553,
    lon: 69.2075,
    flag: "🇦🇫",
  },
  london: options2,
  paris: {
    name: "Paris",
    country: "France",
    lat: 48.8566,
    lon: 2.3522,
    flag: "🇫🇷",
  },
  berlin: {
    name: "Berlin",
    country: "Germany",
    lat: 52.52,
    lon: 13.405,
    flag: "🇩🇪",
  },
  madrid: options3,
  rome: {
    name: "Rome",
    country: "Italy",
    lat: 41.9028,
    lon: 12.4964,
    flag: "🇮🇹",
  },
  amsterdam: {
    name: "Amsterdam",
    country: "Netherlands",
    lat: 52.3676,
    lon: 4.9041,
    flag: "🇳🇱",
  },
  moscow: {
    name: "Moscow",
    country: "Russia",
    lat: 55.7558,
    lon: 37.6173,
    flag: "🇷🇺",
  },
  istanbul: {
    name: "Istanbul",
    country: "Turkey",
    lat: 41.0082,
    lon: 28.9784,
    flag: "🇹🇷",
  },
  newyork: options4,
  losangeles: options5,
  chicago: options6,
  toronto: options7,
  saopaulo: options8,
  buenosaires: options9,
  cairo: {
    name: "Cairo",
    country: "Egypt",
    lat: 30.0444,
    lon: 31.2357,
    flag: "🇪🇬",
  },
  lagos: {
    name: "Lagos",
    country: "Nigeria",
    lat: 6.5244,
    lon: 3.3792,
    flag: "🇳🇬",
  },
  nairobi: options10,
  johannesburg: options11,
  sydney: options12,
  melbourne: options13,
};
const options142 = options14;
function mathHelper(arg, arg2, arg3, arg4) {
  const count = 6371;
  const number = ((arg3 - arg) * Math.PI) / 180;
  const number2 = ((arg4 - arg2) * Math.PI) / 180;
  const value =
    Math.sin(number / 2) * Math.sin(number / 2) +
    Math.cos((arg * Math.PI) / 180) *
      Math.cos((arg3 * Math.PI) / 180) *
      Math.sin(number2 / 2) *
      Math.sin(number2 / 2);
  const number3 = Math.atan2(Math.sqrt(value), Math.sqrt(1 - value)) * 2;
  return count * number3;
}
function fn(toLowerCase) {
  const replaced = toLowerCase.toLowerCase().replace(/[\s\-_]/g, "");
  if (options142[replaced]) {
    return options142[replaced];
  }
  for (const [item, item2] of Object.entries(options142)) {
    if (item.includes(replaced) || replaced.includes(item)) {
      return item2;
    }
    if (item2.name.toLowerCase().replace(/\s/g, "").includes(replaced)) {
      return item2;
    }
  }
  return null;
}
function mathHelper2(arg) {
  const number = arg / 900;
  if (number < 1) {
    return "~" + Math.round(number * 60) + " min";
  }
  const number2 = Math.floor(number);
  const number3 = Math.round((number - number2) * 60);
  if (number3 > 0) {
    return "~" + number2 + "h " + number3 + "m";
  } else {
    return "~" + number2 + "h";
  }
}
function mathHelper3(arg) {
  const number = arg / 80;
  if (number < 1) {
    return "~" + Math.round(number * 60) + " min";
  }
  const number2 = Math.floor(number);
  const number3 = Math.round((number - number2) * 60);
  if (number3 > 0) {
    return "~" + number2 + "h " + number3 + "m";
  } else {
    return "~" + number2 + "h";
  }
}
module.exports = {
  command: "distance",
  aliases: ["dist", "distancecalc", "citydist"],
  category: "utility",
  description: "Calculate distance between two cities with flight and driving time estimates",
  usage: ".distance <city1> to <city2>\nExample: .distance karachi to dubai",
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    const lower = args.join(" ").trim().toLowerCase();
    if (!lower) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "🌍 *Distance Calculator*\n\n*Usage:* `.distance <city1> to <city2>`\n\n*Examples:*\n• `.distance karachi to dubai`\n• `.distance lahore to islamabad`\n• `.distance london to newyork`\n• `.distance tokyo to singapore`\n\n*Supported cities include:*\n🇵🇰 PK · 🇮🇳 IN · 🇦🇪 UAE · 🇸🇦 SA · 🇬🇧 UK\n🇺🇸 USA · 🇨🇳 CN · 🇯🇵 JP · 🇫🇷 FR · 🇩🇪 DE\n🇧🇩 BD · 🇦🇫 AF · 🇮🇷 IR · 🇹🇷 TR · + many more",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    const findIndexResult = args.findIndex((toLowerCase) => toLowerCase.toLowerCase() === "to");
    if (findIndexResult === -1 || findIndexResult === 0 || findIndexResult === args.length - 1) {
      const content = {
        text: "❌ Use: `.distance <city1> to <city2>`",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const lower2 = args.slice(0, findIndexResult).join("").toLowerCase();
    const lower3 = args
      .slice(findIndexResult + 1)
      .join("")
      .toLowerCase();
    const value = fn(lower2);
    const value2 = fn(lower3);
    if (!value) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text:
            "❌ City not found: *" +
            args.slice(0, findIndexResult).join(" ") +
            "*\n\nTry common city names like: karachi, dubai, london, newyork",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    if (!value2) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text:
            "❌ City not found: *" +
            args.slice(findIndexResult + 1).join(" ") +
            "*\n\nTry common city names like: karachi, dubai, london, newyork",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    if (value.name === value2.name) {
      const content = {
        text: "😄 Both cities are the same! Distance is 0 km.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const value3 = mathHelper(value.lat, value.lon, value2.lat, value2.lon);
    const number = value3 * 0.621371;
    const number2 = value3 * 0.539957;
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(
      chatId,
      {
        text:
          "🌍 *Distance Calculator*\n\n" +
          (value.flag + " *From:* " + value.name + ", " + value.country + "\n") +
          (value2.flag + " *To:* " + value2.name + ", " + value2.country + "\n\n") +
          "━━━━━━━━━━━━━━━━━\n📏 *Distance:*\n" +
          ("   • " + Math.round(value3).toLocaleString() + " km\n") +
          ("   • " + Math.round(number).toLocaleString() + " miles\n") +
          ("   • " + Math.round(number2).toLocaleString() + " nautical miles\n\n") +
          ("✈️ *Flight time:* " + mathHelper2(value3) + "\n") +
          ("🚗 *Drive time:* " + mathHelper3(value3) + "\n\n") +
          "📍 *Coordinates:*\n" +
          ("   " + value.name + ": " + value.lat.toFixed(4) + ", " + value.lon.toFixed(4) + "\n") +
          ("   " + value2.name + ": " + value2.lat.toFixed(4) + ", " + value2.lon.toFixed(4)),
        ...channelInfo,
      },
      sendOptions,
    );
  },
};
