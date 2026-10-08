import dotenv from "dotenv";
dotenv.config();

// Usage: npm run telegram:test
// Sends one message with your TELEGRAM_BOT_TOKEN / TELEGRAM_ADMIN_CHAT_ID so you
// can confirm reservation notifications will actually reach you.
import TelegramBot from "node-telegram-bot-api";

async function main(): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
  if (!token || !chatId) {
    console.error("TELEGRAM_BOT_TOKEN and TELEGRAM_ADMIN_CHAT_ID must both be set in .env");
    process.exit(1);
  }
  const bot = new TelegramBot(token, { polling: false });
  try {
    await bot.sendMessage(chatId, "✅ FURUSATO: test notification. New reservations will arrive here.");
    console.log("Sent. Check your Telegram.");
  } catch (err) {
    console.error("Telegram rejected the message:", err instanceof Error ? err.message : err);
    console.error(
      "Common causes: wrong token; wrong chat id; you haven't pressed /start in the bot's chat yet " +
        "(a bot can't message you first); for groups the id must start with -100."
    );
    process.exit(1);
  }
}
main();
