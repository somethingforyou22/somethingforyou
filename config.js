/* =========================================================
   EDIT ME — everything personal lives in this one file.
   Keep the quotes and commas exactly as they are.
   ========================================================= */
const CONFIG = {
  // Who the surprise is for
  name: "Maryam",

  // Your name, shown at the end of the letter (leave "" to skip)
  from: "Muzammil",

  // The code to open the surprise (numbers or letters, any length)
  secretCode: "1219",

  // Optional hint shown under the code boxes (leave "" for no hint)
  hint: "It is your birthday: month and day, four digits.",

  // Number of candles on the cake (1 to 9)
  candles: 5,

  // The big line at the top of the letter
  message: "Happy Birthday to My Dear Maryam! ❤️🎂",

  // The letter. Add, remove or rewrite paragraphs freely.
  letter: [
    "May your day be filled with endless happiness, love, laughter and beautiful moments. You are important and truly special, and I hope you always know how much you are appreciated and valued.",
    "May this new chapter bring you good health, success, peace and everything your heart wishes for. Keep shining, keep smiling and never stop being the amazing person you are.",
    "And just like the moon, you will go through phases of light, of darkness and everything in between. Though you may not always appear with the same brightness, you are always, always there, and I am always here, gazing at you. 🌙❤️",
    "Wishing you a beautiful birthday and a wonderful year ahead. Happy Birthday once again! ❤️",
  ],

  // The last line of the whole surprise
  closing: "Keep shining, keep smiling, and never stop being you. ❤️",

  // Flip cards. "icon" can be any emoji.
  reasons: [
    { icon: "🌷", title: "Kindness", text: "Your kindness is a little light that makes my world brighter." },
    { icon: "😊", title: "Your smile", text: "I don't need sunshine when your smile lights up my world." },
    { icon: "💪", title: "Your strength", text: "You are stronger than you know and more beautiful than you see yourself." },
    { icon: "😂", title: "Your laugh", text: "Your laugh is the sweetest sound in my world." },
    { icon: "💗", title: "Your heart", text: "A kind heart is more beautiful than the prettiest face." },
    { icon: "🌟", title: "Just you", text: "You don't have to be perfect to be precious to someone." },
  ],

  // Three gift boxes to tap open
  gifts: [
    { title: "A day with no worries", text: "For today, every worry is on hold. Your only job is to enjoy it." },
    { title: "Unlimited cake", text: "Seconds are officially allowed. Thirds too. It is your birthday." },
    { title: "A year of good surprises", text: "Good health, peace and lovely moments are heading your way." },
  ],
  // Shown after all three boxes are open
  giftBonus: "Bonus gift: one very big hug, ready to collect whenever you want it. 🤗",

  // The birthday fortune cards (she draws one at random)
  fortunes: [
    "Something you have been waiting for is closer than it looks.",
    "A conversation this year will change how you see yourself, for the better.",
    "You will laugh until it hurts, and it will be about something tiny.",
    "A door you thought was closed is about to open.",
    "Your next big idea will show up when you are not looking for it.",
    "Someone is quietly very proud of you. More than one someone, actually.",
    "This year you will say yes to something that scares you, and love it.",
    "The best day of your year has not happened yet.",
  ],

  // Your own song (optional). Put the mp3 in the "music" folder and write its name here.
  // Leave "" to use the built-in music-box "Happy Birthday" instead.
  music: "",

  // ---- Interactive extras (delete a whole block to remove that feature) ----

  balloons: {
    title: "Push the balloons aside",
    prompt: "Swipe to slide them away. Tap one to pop it. Something is hiding underneath.",
    secretTitle: "Surprise!",
    secret: "You are important and truly special, and I am always here, gazing at you. 🌙",
    wishes: [
      "May your year be full of laughter.",
      "May every wish you made tonight come true.",
      "You deserve all the happiness in the world.",
      "May good health and good news find you often.",
      "May your days be calm and your dreams be big.",
      "You are appreciated and valued more than you know.",
      "May this year be your kindest and your best.",
      "Wishing you endless smiles and sweet surprises.",
      "May you always be surrounded by people who adore you.",
      "Here is to you, and everything beautiful coming your way.",
    ],
  },

  scratch: {
    title: "A little gift for you",
    prompt: "Scratch the card with your finger.",
    icon: "🎁",
    reveal: "This card is good for one birthday treat of your choice. Collect it any time you like!",
  },

  // Photos (optional). Put pictures in the "photos" folder, then list them here.
  photos: [],
};
