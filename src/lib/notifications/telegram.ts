export type TelegramTopic = "leads" | "bookings" | "proposalViews" | "errors" | "inbox";

export type TelegramConfig = {
  botToken?: string;
  chatId?: string;
  // Forum topic (message_thread_id) per topic. Missing topics post to General.
  threads?: Partial<Record<TelegramTopic, number>>;
  fetchImpl?: typeof fetch;
};

const MAX_MESSAGE_LENGTH = 3500;

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const oneLine = (text: string, max: number) => escapeHtml(text.replace(/\s+/g, " ").trim().slice(0, max));

export function formatLeadMessage(lead: {
  name: string; email: string; intent: string; message: string; withAnalysis: boolean;
}): string {
  return [
    `<b>New ${escapeHtml(lead.intent)} lead</b>${lead.withAnalysis ? " (fit analyzed)" : ""}`,
    `From: ${oneLine(lead.name, 120)} &lt;${oneLine(lead.email, 254)}&gt;`,
    "",
    oneLine(lead.message, 1500),
  ].join("\n");
}

export function formatBookingMessage(booking: {
  event: string; name: string; email: string; title?: string; startTime?: string;
}): string {
  return [
    `<b>Booking: ${oneLine(booking.event, 40)}</b>`,
    `${oneLine(booking.name, 120)} &lt;${oneLine(booking.email, 254)}&gt;`,
    booking.title ? oneLine(booking.title, 200) : "",
    booking.startTime ? `Starts: ${oneLine(booking.startTime, 60)}` : "",
  ].filter(Boolean).join("\n");
}

export function formatVouchMessage(vouch: { name: string; relationship: string }): string {
  return `<b>New vouch awaiting approval</b>\n${oneLine(vouch.name, 120)} (${oneLine(vouch.relationship, 160)})`;
}

// Never throws and never blocks the caller's success: a failed alert must not
// fail a saved lead. Returns whether Telegram accepted the message.
export function createTelegram(config: TelegramConfig) {
  return {
    async send(topic: TelegramTopic, html: string): Promise<boolean> {
      if (!config.botToken || !config.chatId) return false;
      const thread = config.threads?.[topic];
      try {
        const response = await (config.fetchImpl ?? fetch)(
          `https://api.telegram.org/bot${config.botToken}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: config.chatId,
              text: html.slice(0, MAX_MESSAGE_LENGTH),
              parse_mode: "HTML",
              link_preview_options: { is_disabled: true },
              ...(thread ? { message_thread_id: thread } : {}),
            }),
            signal: AbortSignal.timeout(5000),
          },
        );
        return response.ok;
      } catch {
        return false;
      }
    },
  };
}
