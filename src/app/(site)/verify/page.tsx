import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { CodeForm, OtherPhoneForm } from "@/components/account-forms";
import { AccountPage } from "@/components/account-page";
import { currentChallenge } from "@/lib/auth";
import { countryOptions, formatPhone } from "@/lib/contact-details";
import { accountsReady, isDev } from "@/lib/messaging";

export const metadata: Metadata = { title: "Enter your code", robots: { index: false } };

export default async function VerifyPage() {
  await connection();
  const current = accountsReady() ? await currentChallenge() : null;
  if (!current) redirect("/signup");
  const { kind, step, email, phone, sent_at, test_code, user_id } = current.challenge;
  const byPhone = step === "phone";
  const signingIn = kind === "login";
  const failed = byPhone && !sent_at;

  return (
    <AccountPage
      title={byPhone ? "Confirm your phone" : signingIn ? "Check your email" : "Confirm your work email"}
      intro={byPhone ? "This is the last step before your workspace." : "The code works for 10 minutes."}
      step={signingIn ? undefined : byPhone ? 2 : 1}
    >
      {isDev && (test_code || (signingIn && !user_id)) && (
        <p className="test-note">
          {test_code ? (
            <>
              Test mode, nothing was sent. Your code is <strong data-test-code>{test_code}</strong>
            </>
          ) : (
            "Test mode: no account uses this email, so no code was made. Visitors aren't told this."
          )}
        </p>
      )}
      {failed ? (
        <p className="error">We couldn&apos;t send a text to {formatPhone(phone!)}. Try again, or use another number.</p>
      ) : (
        <p>
          {signingIn ? "If this address has an account, we sent a code to " : "We sent a code to "}
          <strong>{byPhone ? formatPhone(phone!) : email}</strong>.
        </p>
      )}
      <CodeForm key={step} />
      {byPhone ? (
        <details className="account-more" open={failed}>
          <summary>Use another number</summary>
          <OtherPhoneForm countries={countryOptions()} />
        </details>
      ) : (
        <p className="account-more">
          Wrong address?{" "}
          <Link className="text-link dark" href={signingIn ? "/login" : "/signup"}>
            Start again
          </Link>
        </p>
      )}
    </AccountPage>
  );
}
