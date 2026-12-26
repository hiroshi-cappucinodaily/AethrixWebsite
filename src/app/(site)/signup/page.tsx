import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { SignUpForm } from "@/components/account-forms";
import { AccountPage, AccountsClosed } from "@/components/account-page";
import { currentUser } from "@/lib/auth";
import { countryOptions } from "@/lib/contact-details";
import { accountsReady } from "@/lib/messaging";

export const metadata: Metadata = {
  title: "Create a company account",
  description: "Create an AethrixGroup account with your work email and mobile number.",
  alternates: { canonical: "/signup" },
};

export default async function SignUpPage() {
  await connection();
  const open = accountsReady();
  if (open && (await currentUser())) redirect("/workspace");
  return (
    <AccountPage
      title="Create a company account"
      intro="Send us project requests and keep track of them in one place."
      step={open ? 0 : undefined}
    >
      {open ? (
        <>
          <SignUpForm countries={countryOptions()} />
          <div className="account-more">
            <p>
              Already have an account?{" "}
              <Link className="text-link dark" href="/login">
                Sign in
              </Link>
            </p>
            <p className="note">
              We use these details to run your account and reply to you. Read our <Link href="/privacy">privacy notice</Link>.
            </p>
          </div>
        </>
      ) : (
        <AccountsClosed />
      )}
    </AccountPage>
  );
}
