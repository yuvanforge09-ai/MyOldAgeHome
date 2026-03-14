import { Telegraf } from 'telegraf';

const token = process.env.TELEGRAM_BOT_TOKEN;
export const bot = token ? new Telegraf(token) : null;

export async function sendAdminAlert(message: string) {
  const adminId = process.env.ADMIN_TELEGRAM_CHAT_ID;
  if (!bot || !adminId) {
    console.warn("Telegram bot token or admin chat ID not configured");
    return;
  }
  try {
    await bot.telegram.sendMessage(adminId, message);
  } catch (error) {
    console.error("Failed to send admin alert", error);
  }
}

export async function sendPoll(chatId: string, question: string, options: string[]) {
  if (!bot) throw new Error("Bot not initialized");
  // is_anonymous must be false so we get poll_answer updates with the user's response
  const msg = await bot.telegram.sendPoll(chatId, question, options, { is_anonymous: false });
  return msg.poll.id;
}
