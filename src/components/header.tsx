"use client";

import Link from "next/link";
import { useState } from "react";
import { nav } from "@/data/site";
import { Logo } from "./logo";

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="header" onKeyDown={(e) => e.key === "Escape" && close()}>
      <div className="wrap header-row">
        <Link href="/" aria-label="AethrixGroup home" onClick={close}>
          <Logo />
        </Link>
        <button type="button" className="menu-button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav id="site-nav" aria-label="Main" className={open ? "nav open" : "nav"}>
          {nav.map((item) => (
            <Link key={item.href} href={item.href} onClick={close}>
              {item.label}
            </Link>
          ))}
          <Link href="/login" onClick={close}>
            Sign in
          </Link>
          <Link href="/signup" className="button small" onClick={close}>
            Sign up
          </Link>
        </nav>
      </div>
    </header>
  );
}
