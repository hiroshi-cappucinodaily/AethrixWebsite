import type { ReactNode } from "react";
import Link from "next/link";
import { company, nav } from "@/data/site";
import { Header } from "./header";
import { Logo } from "./logo";

/** Header and footer for the public pages. The workspace has its own header. */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <footer className="footer">
        <div className="wrap">
          <Logo />
          <nav aria-label="Footer">
            {nav.map((n) => (
              <Link key={n.href} href={n.href}>
                {n.label}
              </Link>
            ))}
            <Link href="/privacy">Privacy</Link>
            <a href={`mailto:${company.email}`}>{company.email}</a>
          </nav>
          <p>© 2026 {company.legalName}</p>
        </div>
      </footer>
    </>
  );
}
