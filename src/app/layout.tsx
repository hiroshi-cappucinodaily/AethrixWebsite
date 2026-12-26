import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import { company } from "@/data/site";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"] });

const title = `${company.name} | Custom software and AI systems`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s | ${company.name}` },
  description: company.description,
  openGraph: { type: "website", url: "/", siteName: company.name, title, description: company.description },
  twitter: { card: "summary_large_image", title, description: company.description },
};

export const viewport: Viewport = { themeColor: "#00463c", colorScheme: "light" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${interTight.variable}`} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
