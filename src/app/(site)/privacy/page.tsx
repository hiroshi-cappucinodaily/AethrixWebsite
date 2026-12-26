import type { Metadata } from "next";
import { company } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "What AethrixGroup stores when you create an account, and why.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main id="main" className="band wrap">
      <div className="prose">
        <h1>Privacy notice</h1>
        <p>This notice covers this website and the accounts created on it. {company.legalName} is responsible for the data.</p>
        <h2>What we store</h2>
        <p>
          When you create an account, we store your name, company, work email and mobile number. We also store the project requests
          you send from your workspace.
        </p>
        <h2>Why we store it</h2>
        <p>
          We use your email and phone number to confirm who you are, to sign you in and to reply about your requests. We don&apos;t sell
          your details or use your phone number for marketing.
        </p>
        <h2>Who else handles it</h2>
        <p>
          Twilio sends our text messages, Resend sends our email, and our hosting and database providers run the site. They handle
          your details only to provide those services.
        </p>
        <h2>Cookies</h2>
        <p>
          We set two cookies, both needed for accounts to work: one while you confirm a code, and one that keeps you signed in for up
          to 14 days. We don&apos;t use advertising or analytics cookies. To prevent abuse, we briefly count sign-up attempts by network address.
        </p>
        <h2>Seeing or deleting your data</h2>
        <p>
          Write to{" "}
          <a className="text-link dark" href={`mailto:${company.email}`}>
            {company.email}
          </a>{" "}
          from your account&apos;s email address, and we&apos;ll send you a copy or delete your account.
        </p>
      </div>
    </main>
  );
}
