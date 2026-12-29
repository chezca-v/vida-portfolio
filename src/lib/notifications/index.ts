import "server-only";
import { env } from "@/lib/env";
import { telegramAlertsEnabled } from "@/lib/database/writes";
import { createTelegram, type TelegramTopic } from "./telegram";

const telegram = createTelegram({
  botToken: env.TELEGRAM_BOT_TOKEN,
  chatId: env.TELEGRAM_CHAT_ID,
  threads: {
    leads: env.TELEGRAM_TOPIC_LEADS,
    bookings: env.TELEGRAM_TOPIC_BOOKINGS,
    proposalViews: env.TELEGRAM_TOPIC_PROPOSAL_VIEWS,
    errors: env.TELEGRAM_TOPIC_ERRORS,
    inbox: env.TELEGRAM_TOPIC_INBOX,
  },
});

// Honors the owner's switch (site_config.telegram_alerts_enabled). The settings
// screen's test ping passes force to bypass it.
export async function notify(
  topic: TelegramTopic,
  html: string,
  options: { force?: boolean } = {},
): Promise<boolean> {
  try {
    if (!options.force && !(await telegramAlertsEnabled())) return false;
  } catch {
    return false;
  }
  return telegram.send(topic, html);
}
