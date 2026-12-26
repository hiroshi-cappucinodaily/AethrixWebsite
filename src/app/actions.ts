"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { company, services } from "@/data/site";
import * as auth from "@/lib/auth";
import { cleanEmail, isEmail, isPersonalEmail, parseMobile } from "@/lib/contact-details";
import { query, withinLimit } from "@/lib/db";
import { accountsReady, sendEmail } from "@/lib/messaging";

export type FormState = { error?: string; fields?: Record<string, string>; values?: Record<string, string>; done?: string };

const closed = `Accounts aren't open yet. Please email ${company.email}.`;
const read = (data: FormData, ...keys: string[]) =>
  Object.fromEntries(keys.map((k) => [k, String(data.get(k) ?? "").trim()])) as Record<string, string>;
/** Names go into emails, so line breaks and other control characters are removed. */
const oneLine = (value: string) => value.replace(/[\p{Cc}\u2028\u2029]+/gu, " ").trim();

const badPhone = "Enter a mobile number that can receive text messages.";

export async function signUp(_: FormState, data: FormData): Promise<FormState> {
  if (!accountsReady()) return { error: closed };
  const values = read(data, "name", "company", "email", "country", "phone");
  const fields: Record<string, string> = {};
  const name = oneLine(values.name);
  const organisation = oneLine(values.company);
  const email = cleanEmail(values.email);
  const phone = parseMobile(values.phone, values.country);

  if (!name || name.length > 100) fields.name = "Enter your name.";
  if (!organisation || organisation.length > 120) fields.company = "Enter your company's name.";
  if (!isEmail(email)) fields.email = "Enter a complete email address, like name@company.com.";
  else if (isPersonalEmail(email)) fields.email = "Use your company email. Personal addresses such as Gmail or Yahoo aren't accepted.";
  if (!phone) fields.phone = badPhone;
  if (Object.keys(fields).length || !phone) return { fields, values };

  const error = await auth.startSignup({ name, company: organisation, email, phone });
  if (error) return { error, values };
  redirect("/verify");
}

export async function signIn(_: FormState, data: FormData): Promise<FormState> {
  if (!accountsReady()) return { error: closed };
  const values = read(data, "email");
  const email = cleanEmail(values.email);
  if (!isEmail(email)) return { fields: { email: "Enter a complete email address, like name@company.com." }, values };
  const error = await auth.startLogin(email);
  if (error) return { error, values };
  redirect("/verify");
}

export async function verifyCode(_: FormState, data: FormData): Promise<FormState> {
  const code = String(data.get("code") ?? "").replace(/\D/g, "");
  if (code.length !== 6) return { fields: { code: "Enter the 6-digit code." } };
  const result = await auth.checkCode(code);
  if ("error" in result) return { fields: { code: result.error } };
  redirect(result.next === "workspace" ? "/workspace" : "/verify");
}

export async function resendCode(): Promise<FormState> {
  const error = await auth.resend();
  revalidatePath("/verify");
  return error ? { error } : { done: "If everything is right, a new code is on its way." };
}

export async function changePhone(_: FormState, data: FormData): Promise<FormState> {
  const values = read(data, "country", "phone");
  const phone = parseMobile(values.phone, values.country);
  if (!phone) return { fields: { phone: badPhone }, values };
  const error = await auth.changePhone(phone);
  if (error) return { error, values };
  redirect("/verify");
}

export async function signOut() {
  await auth.endSession();
  redirect("/");
}

export async function createRequest(_: FormState, data: FormData): Promise<FormState> {
  const user = await auth.currentUser();
  if (!user) redirect("/login");
  const values = read(data, "service", "title", "details");
  const title = oneLine(values.title);
  const fields: Record<string, string> = {};
  if (!services.some((s) => s.title === values.service)) fields.service = "Choose a service.";
  if (!title || title.length > 120) fields.title = "Give the project a short name.";
  if (!values.details || values.details.length > 3000) fields.details = "Describe the project in up to 3,000 characters.";
  if (Object.keys(fields).length) return { fields, values };
  if (!(await withinLimit(`request:${user.id}`, 20, 86_400_000))) {
    return { error: `You've sent 20 requests today. Please email ${company.email} for anything else.`, values };
  }

  await query("INSERT INTO requests (id, user_id, service, title, details, status, created_at) VALUES (?, ?, ?, ?, ?, 'Received', ?)", [
    randomUUID(),
    user.id,
    values.service,
    title,
    values.details,
    Date.now(),
  ]);
  after(() =>
    sendEmail({
      to: company.email,
      replyTo: user.email,
      subject: `New request from ${user.company}: ${title}`,
      text: `${values.details}\n\nService: ${values.service}\n${user.name}, ${user.company}\n${user.email}\n${user.phone}`,
    }),
  );
  revalidatePath("/workspace");
  return { done: "Request sent. You can see it in your list." };
}

export async function withdrawRequest(data: FormData) {
  const user = await auth.currentUser();
  if (!user) redirect("/login");
  const [withdrawn] = await query<{ title: string }>(
    "UPDATE requests SET status = 'Withdrawn' WHERE id = ? AND user_id = ? AND status = 'Received' RETURNING title",
    [String(data.get("id") ?? ""), user.id],
  );
  if (withdrawn) {
    after(() =>
      sendEmail({
        to: company.email,
        replyTo: user.email,
        subject: `Request withdrawn by ${user.company}: ${withdrawn.title}`,
        text: `${user.name} withdrew this request.`,
      }),
    );
  }
  revalidatePath("/workspace");
}
