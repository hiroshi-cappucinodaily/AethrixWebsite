import type { Metadata } from "next";
import Link from "next/link";
import { SiteChrome } from "@/components/site-chrome";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteChrome>
      <main id="main" className="band wrap missing">
      <h1>This page doesn&apos;t exist</h1>
      <p>The link may be old, or the address may have a typo.</p>
      <Link href="/" className="button">
        Go to the home page
      </Link>
      </main>
    </SiteChrome>
  );
}
