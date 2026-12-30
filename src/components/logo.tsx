import Image from "next/image";
import { company } from "@/data/site";

/** The "AG" mark on a white tile, so its navy and silver stay readable on the green header and footer. */
export function Logo() {
  return (
    <span className="logo">
      <Image src="/brand/aethrixgroup-logo-tile.png" alt="" width={44} height={44} unoptimized loading="eager" />
      {company.name}
    </span>
  );
}
