import type { ReactNode } from "react";
import { company } from "@/data/site";

const signUpSteps = ["Your details", "Confirm your work email", "Confirm your phone"];

/** Shared layout for sign-up, sign-in and code entry. `step` shows progress through sign-up. */
export function AccountPage({ title, intro, step, children }: { title: string; intro: string; step?: number; children: ReactNode }) {
  return (
    <main id="main" className="account">
      <div className="account-intro">
        <h1>{title}</h1>
        <p>{intro}</p>
        {step !== undefined && (
          <ol className="steps">
            {signUpSteps.map((s, i) => (
              <li key={s} className={i < step ? "done" : undefined} aria-current={i === step ? "step" : undefined}>
                {s}
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="account-main">{children}</div>
    </main>
  );
}

export function AccountsClosed() {
  return (
    <>
      <h2>Accounts aren&apos;t open yet</h2>
      <p>
        Write to{" "}
        <a className="text-link dark" href={`mailto:${company.email}`}>
          {company.email}
        </a>{" "}
        and we&apos;ll reply to you there.
      </p>
    </>
  );
}
