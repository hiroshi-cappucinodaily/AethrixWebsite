"use client";

import { useState, type FormEvent } from "react";
import { company, topics } from "@/data/site";

type Draft = { href: string; text: string };

/** The site has no mail server, so the visitor's own email app sends the message. */
function buildDraft(data: FormData): Draft {
  const get = (key: string) => String(data.get(key) ?? "").trim();
  const from = [get("name"), get("company")].filter(Boolean).join(", ");
  const subject = `${get("topic")}: enquiry from ${from}`;
  const body = `${get("message")}\n\n${from}\n${get("email")}`.replace(/\r?\n/g, "\r\n");
  return {
    href: `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    text: `To: ${company.email}\r\nSubject: ${subject}\r\n\r\n${body}`,
  };
}

export function ContactForm() {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [copied, setCopied] = useState(false);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = buildDraft(new FormData(e.currentTarget));
    setDraft(next);
    setCopied(false);
    window.location.href = next.href;
  }

  async function copy() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.text);
      setCopied(true);
    } catch {
      // Clipboard can be blocked; the email link still works.
    }
  }

  return (
    <form className="form" onSubmit={submit} onChange={() => setDraft(null)}>
      <label>
        Your name
        <input name="name" required maxLength={100} autoComplete="name" />
      </label>
      <label>
        Work email
        <input name="email" type="email" required maxLength={200} autoComplete="email" />
      </label>
      <label>
        Company (optional)
        <input name="company" maxLength={120} autoComplete="organization" />
      </label>
      <label>
        What do you need?
        <select name="topic" defaultValue={topics[0]}>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <label className="full">
        About the project
        <textarea name="message" required rows={5} maxLength={1500} />
      </label>
      <div className="full">
        <button type="submit" className="button">
          Write the email
        </button>
        <p className="note">This opens your email app with the message filled in. Press send there to finish.</p>
        <div role="status">
          {draft && (
            <p className="draft">
              Your email is ready. If your email app didn&apos;t open,{" "}
              <a data-draft href={draft.href}>
                try again
              </a>{" "}
              or{" "}
              <button type="button" onClick={copy}>
                {copied ? "copied to clipboard" : "copy the message"}
              </button>
              .
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
