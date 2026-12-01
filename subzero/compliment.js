// Powered by Mr Frank
const items = [
  "You're amazing just the way you are!",
  "You have a great sense of humor!",
  "You're incredibly thoughtful and kind.",
  "You are more powerful than you know.",
  "You light up the room!",
  "You're a true friend.",
  "You inspire me!",
  "Your creativity knows no bounds!",
  "You have a heart of gold.",
  "You make a difference in the world.",
  "Your positivity is contagious!",
  "You have an incredible work ethic.",
  "You bring out the best in people.",
  "Your smile brightens everyone's day.",
  "You're so talented in everything you do.",
  "Your kindness makes the world a better place.",
  "You have a unique and wonderful perspective.",
  "Your enthusiasm is truly inspiring!",
  "You are capable of achieving great things.",
  "You always know how to make someone feel special.",
  "Your confidence is admirable.",
  "You have a beautiful soul.",
  "Your generosity knows no limits.",
  "You have a great eye for detail.",
  "Your passion is truly motivating!",
  "You are an amazing listener.",
  "You're stronger than you think!",
  "Your laughter is infectious.",
  "You have a natural gift for making others feel valued.",
  "You make the world a better place just by being in it.",
];
module.exports = {
  command: "compliment",
  aliases: ["praise", "nice"],
  category: "group",
  description: "Send a random compliment to a user",
  usage: ".compliment @user",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      if (!msg || !chatId) {
        const options = {
          message: msg,
          chatId,
        };
        console.log("Invalid message or chatId:", options);
        return;
      }
      let split;
      if (msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
        split = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
      } else if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
        split = msg.message.extendedTextMessage.contextInfo.participant;
      }
      if (!split) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "Please mention someone or reply to their message to compliment them!",
          },
          sendOptions,
        );
        return;
      }
      const value = items[Math.floor(Math.random() * items.length)];
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "Hey @" + split.split("@")[0] + ", " + value,
          mentions: [split],
        },
        sendOptions,
      );
    } catch (err) {
      console.error("Error in compliment command:", err);
      if (err?.data === 429) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        try {
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "Please try again in a few seconds.",
            },
            sendOptions,
          );
        } catch (err2) {
          console.error("Error sending retry message:", err2);
        }
      } else {
        try {
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "An error occurred while sending the compliment.",
            },
            sendOptions,
          );
        } catch (err2) {
          console.error("Error sending error message:", err2);
        }
      }
    }
  },
};
