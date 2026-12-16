// Phone number helpers shared by the enquiry form (browser) and the Server Actions.
// Numbers are stored and forwarded in E.164 form, e.g. +971501234567.

import { CODES_BY_ISO, FLAG_CODES, countryForPhone } from "@/lib/dial-codes";

/** Arabic-Indic and Persian digits typed on Arabic keyboards become 0-9. */
export const toLatinDigits = (value) =>
  String(value ?? "").replace(/[٠-٩۰-۹]/g, (d) => String((d.charCodeAt(0) & 0xf) % 10));

/** Keeps only what a phone number can contain: digits, spaces, ( ) - and a leading +. */
export const cleanPhoneInput = (value) =>
  toLatinDigits(value)
    .replace(/[^\d\s()+-]/g, "")
    .replace(/(?!^)\+/g, "");

const names =
  typeof Intl !== "undefined" && Intl.DisplayNames ? new Intl.DisplayNames(["en"], { type: "region" }) : null;

// Countries most Hausen buyers call from, listed first in the picker.
const PRIORITY = ["AE", "SA", "GB", "IN", "RU", "PK", "EG", "KW", "QA", "BH", "OM", "CN", "DE", "FR", "US"];

/** Every country with a flag: { iso, dial: "971", name }, priority countries first, then A to Z. */
export const COUNTRIES = (() => {
  const all = FLAG_CODES.map((iso) => ({ iso, dial: CODES_BY_ISO[iso], name: names?.of(iso) ?? iso }));
  const byIso = Object.fromEntries(all.map((c) => [c.iso, c]));
  const top = PRIORITY.map((iso) => byIso[iso]).filter(Boolean);
  const rest = all.filter((c) => !PRIORITY.includes(c.iso)).sort((a, b) => a.name.localeCompare(b.name));
  return [...top, ...rest];
})();

export const DEFAULT_COUNTRY = "AE";

export const dialFor = (iso) => CODES_BY_ISO[iso] ?? CODES_BY_ISO[DEFAULT_COUNTRY];

/**
 * When a whole international number is typed or pasted ("+44 7700…", "0044 7700…"),
 * returns its country and the national part; otherwise null.
 */
export function splitInternational(value) {
  const trimmed = toLatinDigits(value).trim();
  if (!/^(\+|00)/.test(trimmed)) return null;
  const country = countryForPhone(trimmed);
  if (!country) return null;
  const digits = trimmed.replace(/^(\+|00)/, "").replace(/\D/g, "");
  return { iso: country.iso, national: digits.slice(dialFor(country.iso).length) };
}

/** National digits only, without the trunk 0 used for domestic calls (050… becomes 50…). */
export const nationalDigits = (value) => toLatinDigits(value).replace(/\D/g, "").replace(/^0+/, "");

/**
 * Checks a full number ("+971 50 123 4567") and returns { ok, e164 } or { ok: false, message }.
 * UAE numbers get an exact check (mobile 5X XXX XXXX, landline X XXX XXXX); other countries
 * the international limits (E.164: at most 15 digits in all).
 */
export function validatePhone(value) {
  const trimmed = toLatinDigits(value).trim().replace(/^00/, "+");
  const fail = (message = "Please enter a valid phone number.") => ({ ok: false, message });
  if (!/^\+[\d\s()-]+$/.test(trimmed)) return fail("Please choose a country code and enter your number.");

  const country = countryForPhone(trimmed);
  if (!country) return fail("Please choose a country code and enter your number.");

  const digits = trimmed.replace(/\D/g, "");
  const dial = dialFor(country.iso);
  const national = digits.slice(dial.length).replace(/^0+/, "");
  if (!national) return fail("Please enter your phone number.");

  if (country.iso === "AE" && !/^(5\d{8}|[234679]\d{7})$/.test(national)) {
    return fail("Please enter a valid UAE number, for example 50 123 4567.");
  }
  const total = dial.length + national.length;
  if (national.length < 6 || total > 15) return fail();

  return { ok: true, e164: `+${dial}${national}`, iso: country.iso };
}
