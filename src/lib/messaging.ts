import "server-only";
import { company } from "@/data/site";
import { databaseReady } from "./db";

/**
 * Email goes through Resend and text messages through Twilio Verify.
 * Without keys, development shows codes on screen and production keeps sign-up closed.
 */
const env = process.env;
export const isDev = env.NODE_ENV === "development";
export const emailReady = () => Boolean(env.RESEND_API_KEY);
export const smsReady = () => Boolean(env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_VERIFY_SERVICE_SID);
export const accountsReady = () => isDev || (databaseReady() && emailReady() && smsReady());

export async function sendEmail(message: { to: string; subject: string; text: string; replyTo?: string }) {
  if (!emailReady()) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: env.EMAIL_FROM ?? `${company.name} <${company.email}>`,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        reply_to: message.replyTo,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("Email was not accepted by Resend, status", res.status);
    return res.ok;
  } catch (e) {
    console.error("Email could not be sent:", e instanceof Error ? e.message : e);
    return false;
  }
}

async function twilio(path: string, body: Record<string, string>) {
  return fetch(`https://verify.twilio.com/v2/Services/${env.TWILIO_VERIFY_SERVICE_SID}/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`).toString("base64")}`,
    },
    body: new URLSearchParams(body),
    signal: AbortSignal.timeout(10_000),
  });
}

export async function sendSmsCode(phone: string) {
  try {
    const res = await twilio("Verifications", { To: phone, Channel: "sms" });
    if (!res.ok) console.error("Text message was not accepted by Twilio, status", res.status);
    return res.ok;
  } catch (e) {
    console.error("Text message could not be sent:", e instanceof Error ? e.message : e);
    return false;
  }
}

/** "unavailable" means Twilio could not be asked, which is different from a wrong code. */
export async function checkSmsCode(phone: string, code: string): Promise<"approved" | "wrong" | "unavailable"> {
  try {
    const res = await twilio("VerificationCheck", { To: phone, Code: code });
    if (res.status === 404) return "wrong"; // expired, already used or too many tries
    if (!res.ok) return "unavailable";
    return ((await res.json()) as { status?: string }).status === "approved" ? "approved" : "wrong";
  } catch {
    return "unavailable";
  }
}
