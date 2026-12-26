import "server-only";
import { createHash, randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { after } from "next/server";
import { company } from "@/data/site";
import { query, withinLimit } from "./db";
import { checkSmsCode, emailReady, isDev, sendEmail, sendSmsCode, smsReady } from "./messaging";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const CODE_LIFE = 10 * MINUTE;
const CHALLENGE_LIFE = 45 * MINUTE;
const SESSION_LIFE = 14 * DAY;
const MAX_TRIES = 5;
const CHALLENGE_COOKIE = "ag_verify";
const SESSION_COOKIE = "ag_session";

export type User = { id: string; name: string; company: string; email: string; phone: string };
export type Challenge = {
  id: string;
  kind: "signup" | "login";
  step: "email" | "phone";
  user_id: string | null;
  name: string | null;
  company: string | null;
  email: string;
  phone: string | null;
  code_hash: string | null;
  test_code: string | null;
  sent_at: number;
};

const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const cookieOptions = (life: number) =>
  ({ httpOnly: true, secure: !isDev, sameSite: "lax", path: "/", maxAge: Math.floor(life / 1000) }) as const;

async function clientAddress() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

/* Sessions: the browser holds a random token, the database only its hash. */

async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await query("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)", [hash(token), userId, Date.now() + SESSION_LIFE]);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, cookieOptions(SESSION_LIFE));
  jar.delete(CHALLENGE_COOKIE);
}

export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [user] = await query<User>(
    `SELECT u.id, u.name, u.company, u.email, u.phone FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.expires_at > ?`,
    [hash(token), Date.now()],
  );
  return user ?? null;
});

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await query("DELETE FROM sessions WHERE id = ?", [hash(token)]);
  jar.delete(SESSION_COOKIE);
}

export async function findUser(email: string) {
  const [user] = await query<User>("SELECT id, name, company, email, phone FROM users WHERE email = ?", [email]);
  return user as User | undefined;
}

/* Challenges: one sign-up or sign-in in progress, held between pages by a cookie. */

export async function currentChallenge(): Promise<{ challenge: Challenge; token: string } | null> {
  const token = (await cookies()).get(CHALLENGE_COOKIE)?.value;
  if (!token) return null;
  const [challenge] = await query<Challenge>("SELECT * FROM challenges WHERE id = ? AND expires_at > ?", [hash(token), Date.now()]);
  return challenge ? { challenge, token } : null;
}

const timedOut = "This page has timed out. Please start again.";
const wrongCode = "That code isn't right. Check it and try again.";
const tooMany = "Too many codes have been requested. Please wait an hour and try again.";

async function mayStart() {
  return withinLimit(`start:${await clientAddress()}`, 20, 60 * MINUTE);
}

/** Creates a code and sends it. Returns a message for the visitor when it could not be sent. */
export async function sendCode(challenge: Challenge, token: string): Promise<string | null> {
  const { id, step, email, phone } = challenge;
  const target = step === "email" ? email : phone!;
  if (!(await withinLimit(`send:${target}`, 5, 60 * MINUTE))) return tooMany;
  if (step === "phone") {
    // Text messages cost money, so they also have a limit per visitor and per day.
    if (!(await withinLimit(`sms:${await clientAddress()}`, 10, 60 * MINUTE))) return tooMany;
    if (!(await withinLimit("sms:all", Number(process.env.SMS_DAILY_LIMIT ?? 200), DAY))) {
      return `We can't send text messages right now. Please email ${company.email}.`;
    }
  }

  if (challenge.kind === "login" && !challenge.user_id) {
    // No account: keep the same timers and limits as a real sign-in, but send nothing.
    await query("UPDATE challenges SET attempts = 0, sent_at = ?, code_expires_at = ? WHERE id = ?", [Date.now(), Date.now() + CODE_LIFE, id]);
    return null;
  }

  // Twilio creates and checks its own codes. In every other case the code is ours.
  const viaTwilio = step === "phone" && smsReady();
  const code = viaTwilio ? null : String(randomInt(1_000_000)).padStart(6, "0");
  const live = step === "email" ? emailReady() : viaTwilio;
  if (!live && !isDev) return `Sign-up isn't open yet. Please email ${company.email}.`;

  const now = Date.now();
  await query("UPDATE challenges SET code_hash = ?, test_code = ?, attempts = 0, sent_at = ?, code_expires_at = ? WHERE id = ?", [
    code && hash(code + token),
    live ? null : code,
    now,
    now + CODE_LIFE,
    id,
  ]);
  if (!live) return null;

  const deliver = () =>
    step === "phone"
      ? sendSmsCode(phone!)
      : sendEmail({
          to: email,
          subject: `Your ${company.name} code: ${code}`,
          text: `Your ${company.name} code is ${code}.\n\nIt works for 10 minutes. If you didn't ask for it, you can ignore this email.`,
        });

  if (challenge.kind === "login") {
    // Sent after the response, so timing doesn't reveal which addresses have an account.
    after(deliver);
    return null;
  }
  if (await deliver()) return null;
  await query("UPDATE challenges SET sent_at = 0, code_expires_at = 0 WHERE id = ?", [id]);
  return step === "phone"
    ? "We couldn't text that number. Check it, or try again in a few minutes."
    : "We couldn't send the email. Check the address, or try again in a few minutes.";
}

async function openChallenge(values: Pick<Challenge, "kind" | "email"> & Partial<Challenge>) {
  if (!(await mayStart())) return tooMany;
  const now = Date.now();
  await query("DELETE FROM challenges WHERE expires_at <= ?", [now]);
  await query("DELETE FROM sessions WHERE expires_at <= ?", [now]);
  await query("DELETE FROM limits WHERE reset_at <= ?", [now]);

  const token = randomBytes(32).toString("base64url");
  const [challenge] = await query<Challenge>(
    `INSERT INTO challenges (id, kind, step, user_id, name, company, email, phone, sent_at, expires_at)
     VALUES (?, ?, 'email', ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
    [
      hash(token),
      values.kind,
      values.user_id ?? null,
      values.name ?? null,
      values.company ?? null,
      values.email,
      values.phone ?? null,
      now,
      now + CHALLENGE_LIFE,
    ],
  );
  const problem = await sendCode(challenge, token);
  if (problem) return problem;
  (await cookies()).set(CHALLENGE_COOKIE, token, cookieOptions(CHALLENGE_LIFE));
  return null;
}

export const startSignup = (v: { name: string; company: string; email: string; phone: string }) =>
  openChallenge({ kind: "signup", ...v });

/** Behaves the same whether or not the address has an account. */
export async function startLogin(email: string) {
  const user = await findUser(email);
  return openChallenge({ kind: "login", email, user_id: user?.id });
}

export async function resend(): Promise<string | null> {
  const current = await currentChallenge();
  if (!current) return timedOut;
  const { challenge, token } = current;
  if (Date.now() - challenge.sent_at < 30_000) return "We've just sent a code. Give it half a minute, then try again.";
  return sendCode(challenge, token);
}

export async function changePhone(phone: string): Promise<string | null> {
  const current = await currentChallenge();
  if (!current || current.challenge.step !== "phone") return timedOut;
  await query("UPDATE challenges SET phone = ?, code_hash = NULL, code_expires_at = 0 WHERE id = ? AND step = 'phone'", [
    phone,
    current.challenge.id,
  ]);
  return sendCode({ ...current.challenge, phone }, current.token);
}

export type CheckResult = { error: string } | { next: "phone" | "workspace" };

export async function checkCode(code: string): Promise<CheckResult> {
  const current = await currentChallenge();
  if (!current) return { error: timedOut };
  const { token } = current;

  // Counting the try and reading the row in one statement stops parallel guesses from slipping past the limit.
  const [c] = await query<Challenge>(
    "UPDATE challenges SET attempts = attempts + 1 WHERE id = ? AND attempts < ? AND code_expires_at > ? RETURNING *",
    [current.challenge.id, MAX_TRIES, Date.now()],
  );
  if (!c) return { error: "That code has expired or was tried too often. Send a new one." };

  if (c.step === "phone" && !c.code_hash) {
    const result = await checkSmsCode(c.phone!, code);
    if (result === "unavailable") return { error: "We can't check codes right now. Please try again in a minute." };
    if (result === "wrong") return { error: wrongCode };
  } else if (!c.code_hash || !timingSafeEqual(Buffer.from(hash(code + token)), Buffer.from(c.code_hash))) {
    return { error: wrongCode };
  }

  if (c.step === "email") {
    const user = await findUser(c.email);
    if (!user) {
      if (c.kind === "login") return { error: wrongCode };
      const [moved] = await query<Challenge>(
        "UPDATE challenges SET step = 'phone', code_hash = NULL, test_code = NULL, sent_at = 0, code_expires_at = 0 WHERE id = ? AND step = 'email' RETURNING *",
        [c.id],
      );
      // If the text can't be sent, the next page says so and offers another number.
      if (moved) await sendCode(moved, token);
      return { next: "phone" };
    }
    // Signing in, or signing up again with an address that already has an account.
    if (!(await consume(c.id))) return { error: "That code was already used. Please start again." };
    await createSession(user.id);
    return { next: "workspace" };
  }

  if (!(await consume(c.id))) return { error: "That code was already used. Please start again." };
  await query(
    "INSERT INTO users (id, name, company, email, phone, created_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(email) DO NOTHING",
    [randomUUID(), c.name, c.company, c.email, c.phone, Date.now()],
  );
  await createSession((await findUser(c.email))!.id);
  return { next: "workspace" };
}

async function consume(id: string) {
  return (await query("DELETE FROM challenges WHERE id = ? RETURNING id", [id])).length === 1;
}
