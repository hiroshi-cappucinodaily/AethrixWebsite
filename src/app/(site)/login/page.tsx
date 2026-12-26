import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { SignInForm } from "@/components/account-forms";
import { AccountPage, AccountsClosed } from "@/components/account-page";
import { currentUser } from "@/lib/auth";
import { accountsReady } from "@/lib/messaging";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your AethrixGroup workspace.",
  alternates: { canonical: "/login" },
};

export default async function SignInPage() {
  await connection();
  const open = accountsReady();
  if (open && (await currentUser())) redirect("/workspace");
  return (
    <AccountPage title="Sign in to your workspace" intro="There's no password. We email you a code each time you sign in.">
      {open ? (
        <>
          <SignInForm />
          <p className="account-more">
            New here?{" "}
            <Link className="text-link dark" href="/signup">
              Create a company account
            </Link>
          </p>
        </>
      ) : (
        <AccountsClosed />
      )}
    </AccountPage>
  );
}
