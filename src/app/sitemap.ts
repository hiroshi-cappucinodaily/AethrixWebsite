import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/signup", "/login", "/privacy"].map((path) => ({ url: siteUrl + path, changeFrequency: "monthly" }));
}
