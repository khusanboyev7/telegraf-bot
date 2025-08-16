import { Telegraf, Markup } from "telegraf";
import { config } from "dotenv";
import { join } from "path";

config();
const bot = new Telegraf(process.env.BOT_TOKEN);

const mainMenu = [
  ["Menu", "Savat"],
  ["Biz haqimizda", "Sozlamalar"],
];

const imagePath = (file) => join(process.cwd(), "images", file);

const categories = {
  burgers: [
    {
      id: 1,
      name: "Cheeseburger",
      price: 20000,
      image: imagePath("cheeseburger.png"),
    },
    {
      id: 2,
      name: "Double Burger",
      price: 28000,
      image: imagePath("doubleburger.png"),
    },
  ],
  lavash: [
    {
      id: 3,
      name: "Lavash Go'shtli",
      price: 25000,
      image: imagePath("lavashmeat.png"),
    },
    {
      id: 4,
      name: "Lavash Tovuqli",
      price: 23000,
      image: imagePath("lavashchicken.png"),
    },
  ],
  drinks: [
    { id: 5, name: "Coca Cola", price: 16000, image: imagePath("cola.png") },
    { id: 6, name: "Fanta", price: 16000, image: imagePath("fanta.png") },
  ],
};

const carts = {};

bot.start((ctx) => {
  ctx.reply(
    "Assalomu alaykum! Evos Fast Food botiga xush kelibsiz!\nOvqat buyurtma berish uchun menyudan foydalaning.",
    Markup.keyboard(mainMenu).resize()
  );
});

bot.hears("Biz haqimizda", (ctx) => {
  ctx.replyWithPhoto(
    { source: imagePath("about.png") },
    {
      caption:
        "Evos — tezkor va mazali fast food yetkazib berish xizmati!\nYetkazib berish muddati: 30 daqiqa ichida.",
    }
  );
});

bot.hears("Menu", (ctx) => {
  ctx.reply(
    "Kategoriyani tanlang:",
    Markup.inlineKeyboard([
      [Markup.button.callback("Burgerlar", "cat_burgers")],
      [Markup.button.callback("Lavashlar", "cat_lavash")],
      [Markup.button.callback("Ichimliklar", "cat_drinks")],
      [Markup.button.callback("Orqaga", "back_main")],
    ])
  );
});

bot.action(/cat_(.+)/, (ctx) => {
  const category = ctx.match[1];
  if (categories[category]) {
    categories[category].forEach((item) => {
      ctx.replyWithPhoto(
        { source: item.image },
        {
          caption: `${item.name}\nNarx: ${item.price} so'm`,
          ...Markup.inlineKeyboard([
            [Markup.button.callback("Savatga qo‘shish", `add_${item.id}`)],
            [Markup.button.callback("Orqaga", "back_menu")],
          ]),
        }
      );
    });
  }
});

bot.action("back_main", (ctx) => {
  ctx.deleteMessage();
  ctx.reply("Asosiy menyuga qaytdingiz", Markup.keyboard(mainMenu).resize());
});

bot.action("back_menu", (ctx) => {
  ctx.deleteMessage();
  ctx.reply(
    "Kategoriyani tanlang:",
    Markup.inlineKeyboard([
      [Markup.button.callback("Burgerlar", "cat_burgers")],
      [Markup.button.callback("Lavashlar", "cat_lavash")],
      [Markup.button.callback("Ichimliklar", "cat_drinks")],
      [Markup.button.callback("Orqaga", "back_main")],
    ])
  );
});

bot.action(/add_(.+)/, (ctx) => {
  const foodId = parseInt(ctx.match[1]);
  const userId = ctx.from.id;

  const food = Object.values(categories)
    .flat()
    .find((f) => f.id === foodId);
  if (!food) return ctx.answerCbQuery("Ovqat topilmadi!");

  if (!carts[userId]) carts[userId] = [];
  carts[userId].push(food);

  ctx.answerCbQuery(`${food.name} savatga qo‘shildi!`);
});

bot.hears("Savat", (ctx) => {
  const userId = ctx.from.id;
  const cart = carts[userId] || [];

  if (cart.length === 0) {
    return ctx.reply("Savat bo‘sh!");
  }

  let total = 0;
  let text = "Savatingiz:\n\n";
  cart.forEach((item, index) => {
    text += `${index + 1}. ${item.name} - ${item.price} so'm\n`;
    total += item.price;
  });
  text += `\nJami: ${total} so'm`;

  ctx.reply(
    text,
    Markup.inlineKeyboard([
      [Markup.button.callback("Buyurtmani tasdiqlash", "confirm_order")],
      [Markup.button.callback("Savatni tozalash", "clear_cart")],
      [Markup.button.callback("Orqaga", "back_main")],
    ])
  );
});

bot.action("confirm_order", (ctx) => {
  const userId = ctx.from.id;
  carts[userId] = [];
  ctx.editMessageText(
    "Buyurtmangiz qabul qilindi! Tez orada siz bilan bog‘lanamiz."
  );
});

bot.action("clear_cart", (ctx) => {
  const userId = ctx.from.id;
  carts[userId] = [];
  ctx.editMessageText("Savat tozalandi.");
});

bot.hears("Sozlamalar", (ctx) => {
  ctx.reply("Sozlamalar bo‘limi hozircha ishlamaydi.");
});

bot.launch();
console.log("Bot ishga tushdi");

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
