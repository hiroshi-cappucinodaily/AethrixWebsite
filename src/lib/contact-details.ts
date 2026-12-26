import "server-only";
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/max";
// Free and disposable mailbox providers, from the MIT-licensed free-email-domains 1.16.46.
import personalDomains from "@/data/personal-email-domains.json";

const personal = new Set<string>([...personalDomains, "privaterelay.appleid.com", "duck.com", "mozmail.com", "hey.com", "10minutemail.com"]);
const familiar = /^(gmail|googlemail|yahoo|ymail|rocketmail|hotmail|outlook|aol|gmx)\.[a-z]{2,3}(\.[a-z]{2})?$/;

export const cleanEmail = (value: string) => value.trim().toLowerCase();

export const isEmail = (email: string) =>
  email.length <= 200 && /^[^\s@,;<>"]+@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/.test(email);

/** True for Gmail, Yahoo, throwaway inboxes and similar, including their subdomains. */
export function isPersonalEmail(email: string) {
  const domain = email.slice(email.lastIndexOf("@") + 1);
  if (familiar.test(domain)) return true;
  const parts = domain.split(".");
  return parts.some((_, i) => i < parts.length - 1 && personal.has(parts.slice(i).join(".")));
}

/** Returns the number as +818012345678, or null when it can't receive a text message. */
export function parseMobile(value: string, country: string) {
  const known = getCountries().includes(country as CountryCode) ? (country as CountryCode) : undefined;
  const phone = parsePhoneNumberFromString(value, known);
  if (!phone?.isValid()) return null;
  const type = phone.getType();
  if (type && type !== "MOBILE" && type !== "FIXED_LINE_OR_MOBILE") return null;
  return phone.number as string;
}

export const formatPhone = (phone: string) => parsePhoneNumberFromString(phone)?.formatInternational() ?? phone;

export type Country = { code: string; label: string };

export function countryOptions(): Country[] {
  const names = new Intl.DisplayNames(["en"], { type: "region" });
  return getCountries()
    .map((code) => ({ code, label: `${names.of(code) ?? code} (+${getCountryCallingCode(code)})` }))
    .sort((a, b) => a.label.localeCompare(b.label, "en"));
}
