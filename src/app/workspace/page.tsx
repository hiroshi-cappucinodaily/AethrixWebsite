import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { signOut, withdrawRequest } from "@/app/actions";
import { RequestForm } from "@/components/account-forms";
import { Logo } from "@/components/logo";
import { company } from "@/data/site";
import { currentUser } from "@/lib/auth";
import { formatPhone } from "@/lib/contact-details";
import { query } from "@/lib/db";
import { accountsReady } from "@/lib/messaging";

export const metadata: Metadata = { title: "Workspace", robots: { index: false } };

type Request = { id: string; service: string; title: string; details: string; status: string; created_at: number };

const day = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });

export default async function WorkspacePage() {
  await connection();
  const user = accountsReady() ? await currentUser() : null;
  if (!user) redirect("/login");
  const requests = await query<Request>(
    "SELECT id, service, title, details, status, created_at FROM requests WHERE user_id = ? ORDER BY created_at DESC",
    [user.id],
  );

  return (
    <>
      <header className="header">
        <div className="wrap header-row">
          <Link href="/" aria-label="AethrixGroup home">
            <Logo />
          </Link>
          <div className="workspace-user">
            <span>{user.company}</span>
            <form action={signOut}>
              <button type="submit" className="plain">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main id="main">
        <div className="workspace-top">
          <div className="wrap">
            <h1>Welcome, {user.name}</h1>
            <p>Tell us what you need built, and follow your requests here.</p>
          </div>
        </div>
        <div className="wrap workspace">
          <div>
            <section>
              <h2>Your requests</h2>
              {requests.length ? (
                <ul className="requests">
                  {requests.map((r) => (
                    <li key={r.id}>
                      <div>
                        <h3>{r.title}</h3>
                        <p className="meta">
                          {r.service}, sent {day.format(r.created_at)}
                        </p>
                      </div>
                      <span className={r.status === "Withdrawn" ? "status withdrawn" : "status"}>{r.status}</span>
                      <p className="details">{r.details}</p>
                      {r.status === "Received" && (
                        <form action={withdrawRequest}>
                          <input type="hidden" name="id" value={r.id} />
                          <button type="submit" className="plain" aria-label={`Withdraw ${r.title}`}>
                            Withdraw
                          </button>
                        </form>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty">You haven&apos;t sent a request yet. Use the form below to describe your first project.</p>
              )}
            </section>
            <section>
              <h2>New request</h2>
              <RequestForm />
            </section>
          </div>
          <aside>
            <h2>Your account</h2>
            <dl className="details-list">
              <dt>Company</dt>
              <dd>{user.company}</dd>
              <dt>Work email, confirmed</dt>
              <dd>{user.email}</dd>
              <dt>Mobile number, confirmed</dt>
              <dd>{formatPhone(user.phone)}</dd>
            </dl>
            <p className="note">
              To change these details or ask a question, write to{" "}
              <a className="text-link dark" href={`mailto:${company.email}`}>
                {company.email}
              </a>
              .
            </p>
          </aside>
        </div>
      </main>
    </>
  );
}
