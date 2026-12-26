import { company } from "@/data/site";

/** Same mark as public/brand/aethrixgroup-icon.svg: a solid "A" with a coral centre. */
export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="206 232 612 560" width="35" height="32" aria-hidden="true">
        <path d="M426 232H598L818 792H646L512 451 378 792H206Z" fill="var(--lime)" />
        <path d="M512 560 603 792H421Z" fill="var(--coral)" />
      </svg>
      {company.name}
    </span>
  );
}
