import { env } from "@/lib/env";
import { databaseUnavailable } from "@/lib/api/guards";
import { insertBookingLead } from "@/lib/database/writes";
import { errorResponse, jsonResponse } from "@/lib/http";
import { notify } from "@/lib/notifications";
import { formatBookingMessage } from "@/lib/notifications/telegram";
import { verifyHmacSha256 } from "@/lib/security/webhook";
import { calWebhookSchema } from "@/lib/validators/calWebhook";

export async function POST(request: Request) {
  const secret = env.CAL_WEBHOOK_SECRET;
  if (!secret) return errorResponse(503, "webhook_not_configured");

  // The signature covers the exact bytes sent, so verify before parsing.
  const raw = await request.text();
  if (!verifyHmacSha256(raw, request.headers.get("x-cal-signature-256"), secret)) {
    return errorResponse(401, "invalid_signature");
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return errorResponse(400, "invalid_json");
  }
  const parsed = calWebhookSchema.safeParse(json);
  if (!parsed.success) return errorResponse(400, "invalid_request");

  const { triggerEvent, payload } = parsed.data;
  const events = ["BOOKING_CREATED", "BOOKING_RESCHEDULED", "BOOKING_CANCELLED"];
  // Other events, including Cal.com's PING test, are acknowledged and ignored.
  if (!payload || !events.includes(triggerEvent)) {
    return jsonResponse({ ok: true, ignored: true });
  }

  const attendee = payload.attendees[0];
  const alert = formatBookingMessage({
    event: triggerEvent.replace("BOOKING_", "").toLowerCase(),
    name: attendee.name,
    email: attendee.email,
    title: payload.title,
    startTime: payload.startTime,
  });

  if (triggerEvent === "BOOKING_CREATED") {
    try {
      const isNew = await insertBookingLead({
        externalRef: payload.uid,
        name: attendee.name,
        email: attendee.email,
        message: payload.title ?? "Discovery call booked",
      });
      // A retried delivery is already stored and was already announced.
      if (!isNew) return jsonResponse({ ok: true, duplicate: true });
    } catch {
      // Non-2xx makes Cal.com retry, which the unique ref makes safe.
      return databaseUnavailable();
    }
  }

  await notify("bookings", alert);
  return jsonResponse({ ok: true });
}
