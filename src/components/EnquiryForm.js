"use client";

import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { submitEnquiry } from "@/app/actions";
import {
  COUNTRIES,
  DEFAULT_COUNTRY,
  cleanPhoneInput,
  dialFor,
  nationalDigits,
  splitInternational,
  validatePhone,
} from "@/lib/phone";

const LABEL = "block font-body text-[10px] font-medium uppercase leading-none tracking-[0.18em] text-gold-pale";
// Inputs are 14px from tablet up and 16px on phones: below 16px, iPhone Safari zooms the page on focus.
const INPUT =
  "mt-[17px] block h-[37px] w-full rounded-none border-0 border-b border-white bg-transparent p-0 pb-[16px] font-body text-[16px] font-light leading-[20px] sm:text-[14px] text-white placeholder:text-white/60 focus:border-gold-light focus:outline-none focus-visible:outline-none aria-[invalid=true]:border-[#f2a08f]";
const ERROR = "mt-2 block font-body text-[12px] leading-[16px] text-[#f2a08f]";

function Field({ id, name, label, error, className = "", ...inputProps }) {
  const errorId = `${id}-error`;
  return (
    <div className={`js-field ${className}`}>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        className={INPUT}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <span id={errorId} className={ERROR}>
          {error}
        </span>
      )}
    </div>
  );
}

/**
 * Phone field: a country picker (flag and dialling code, UAE by default) beside the national
 * number. Typing or pasting a full international number ("+44 7700…") switches the country.
 * The number is sent as "+<code> <number>" in a hidden field and checked again on the server.
 */
const subscribeNever = () => () => {};

function PhoneField({ id, error }) {
  const inputRef = useRef(null);
  // Country names come from the browser's own data, which can differ from the server's,
  // so the full list is rendered in the browser only.
  const inBrowser = useSyncExternalStore(subscribeNever, () => true, () => false);
  const [iso, setIso] = useState(DEFAULT_COUNTRY);
  const [number, setNumber] = useState("");
  const [localError, setLocalError] = useState("");
  const dial = dialFor(iso);
  const country = COUNTRIES.find((c) => c.iso === iso);
  const full = nationalDigits(number) ? `+${dial} ${number.trim()}` : "";
  const shownError = localError || error;
  const errorId = `${id}-error`;
  const filled = number.trim() !== "";

  // The form is cleared after it is sent; clear the field with it.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const clear = () => {
      setIso(DEFAULT_COUNTRY);
      setNumber("");
      setLocalError("");
    };
    form.addEventListener("reset", clear);
    return () => form.removeEventListener("reset", clear);
  }, []);

  const onChange = (event) => {
    const value = cleanPhoneInput(event.target.value);
    const international = splitInternational(value);
    if (international) {
      setIso(international.iso);
      setNumber(international.national);
    } else {
      setNumber(value);
    }
    setLocalError("");
  };

  // Checked when the visitor leaves the field, so mistakes show before sending.
  const onBlur = () => {
    if (!filled) return;
    const result = validatePhone(full);
    setLocalError(result.ok ? "" : result.message);
  };

  return (
    <div className="js-field">
      <label htmlFor={id} className={LABEL}>
        Phone
      </label>
      <div
        data-invalid={shownError ? "true" : undefined}
        className="mt-[17px] flex h-[37px] items-start border-b border-white focus-within:border-gold-light data-[invalid=true]:border-[#f2a08f]"
      >
        <div
          className={`relative flex h-[20px] shrink-0 items-center gap-[7px] pr-[12px] text-[16px] font-light leading-[20px] sm:text-[14px] text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-gold-light`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG, nothing to optimise */}
          <img
            key={iso}
            src={`/flags/${iso}.svg`}
            alt=""
            width={21}
            height={14}
            className="h-[14px] w-[21px] rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(255,255,255,0.25)] motion-safe:animate-[flag-in_0.25s_ease-out]"
          />
          <span aria-hidden="true">+{dial}</span>
          <svg aria-hidden="true" viewBox="0 0 10 6" className="h-[6px] w-[10px]" fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M1 1l4 4 4-4" />
          </svg>
          {/* Native picker laid over the flag: keyboard, screen reader and mobile friendly. */}
          <select
            aria-label="Country code"
            value={iso}
            onChange={(event) => {
              setIso(event.target.value);
              setLocalError("");
              inputRef.current?.focus();
            }}
            className="absolute inset-0 cursor-pointer appearance-none opacity-0"
          >
            {(inBrowser ? COUNTRIES : [country]).map((c) => (
              <option key={c.iso} value={c.iso} className="text-black">
                {c.name} (+{c.dial})
              </option>
            ))}
          </select>
        </div>
        <input
          ref={inputRef}
          id={id}
          type="tel"
          placeholder={iso === "AE" ? "50 123 4567" : "Phone number"}
          autoComplete="tel-national"
          inputMode="tel"
          required
          maxLength={25}
          value={number}
          onChange={onChange}
          onBlur={onBlur}
          className="block h-[20px] min-w-0 flex-1 rounded-none border-0 bg-transparent p-0 font-body text-[16px] font-light leading-[20px] sm:text-[14px] text-white placeholder:text-white/60 focus:outline-none focus-visible:outline-none"
          aria-invalid={shownError ? "true" : undefined}
          aria-describedby={shownError ? errorId : undefined}
        />
        <input type="hidden" name="phone" value={full} />
      </div>
      {shownError && (
        <span id={errorId} className={ERROR}>
          {shownError}
        </span>
      )}
    </div>
  );
}

// Haus 99 brochure, hosted on Cloudflare. Set NEXT_PUBLIC_BROCHURE_URL in Render (then
// redeploy); until it is set, brochure requests get the "we will send it" message.
const BROCHURE_URL = process.env.NEXT_PUBLIC_BROCHURE_URL ?? "";

/**
 * Enquiry form shared by the Contact section and the pop-up.
 * `idPrefix` keeps element ids unique when the form appears more than once on the page.
 */
export default function EnquiryForm({ idPrefix, intent = "register" }) {
  const [state, formAction, pending] = useActionState(submitEnquiry, { status: "idle" });
  const errors = state.status === "invalid" ? state.errors : {};
  const id = (name) => `${idPrefix}-${name}`;

  // Brochure: once the form has been submitted (valid and not rate-limited), the file
  // downloads. Also when the lead could not be forwarded, so the visitor still gets it.
  const brochure =
    intent === "brochure" &&
    BROCHURE_URL &&
    (state.status === "success" || (state.status === "error" && state.code !== "limited"));

  useEffect(() => {
    if (!brochure) return;
    const link = document.createElement("a");
    link.href = BROCHURE_URL;
    link.download = "";
    // A new tab, so a browser that opens the PDF instead of saving it keeps the site open.
    link.target = "_blank";
    link.rel = "noopener";
    document.body.append(link);
    link.click();
    link.remove();
  }, [brochure]);

  if (state.status === "success" || brochure) {
    return (
      <div role="status" className="js-field py-10 font-body text-white">
        <p className={LABEL}>Thank you</p>
        <p className="mt-5 text-[18px] font-light leading-[30px]">
          {brochure ? (
            <>
              Your Haus 99 brochure is downloading. If it does not start,{" "}
              <a href={BROCHURE_URL} target="_blank" rel="noopener" className="underline underline-offset-4 hover:text-gold-light">
                download it here
              </a>
              .
            </>
          ) : intent === "brochure" ? (
            "Your request has been received. Our team will send you the Haus 99 brochure shortly."
          ) : (
            "Your enquiry has been received. One of our property advisors will be in touch shortly."
          )}
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="font-body">
      <input type="hidden" name="intent" value={intent} />
      {/* Honeypot for spam bots: hidden from people and assistive technology. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("company")}>Company</label>
        <input id={id("company")} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-x-8 gap-y-[38px] sm:grid-cols-2">
        <Field
          id={id("first-name")}
          name="firstName"
          label="First name"
          placeholder="Enter your first name"
          autoComplete="given-name"
          required
          maxLength={80}
          error={errors.firstName}
        />
        <Field
          id={id("last-name")}
          name="lastName"
          label="Last name"
          placeholder="Enter your last name"
          autoComplete="family-name"
          required
          maxLength={80}
          error={errors.lastName}
        />

        <fieldset
          className="js-field sm:col-span-2"
          aria-describedby={errors.role ? id("role-error") : undefined}
        >
          <legend className={LABEL}>I am a</legend>
          <div className="mt-[16px] flex flex-wrap gap-3">
            {[
              { value: "buyer", label: "Buyer / Investor" },
              { value: "broker", label: "Broker / Agent" },
            ].map((option, index) => (
              <label key={option.value} className="cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  defaultChecked={index === 0}
                  className="peer sr-only"
                />
                <span className="flex h-[41px] items-center rounded-full border border-white px-[19px] text-[10px] uppercase leading-none tracking-[0.2em] text-white transition-colors peer-checked:border-gold peer-checked:bg-gold peer-checked:text-forest peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-gold-light">
                  {option.label}
                </span>
              </label>
            ))}
          </div>
          {errors.role && (
            <span id={id("role-error")} className={ERROR}>
              {errors.role}
            </span>
          )}
        </fieldset>

        <PhoneField id={id("phone")} error={errors.phone} />
        <Field
          id={id("email")}
          name="email"
          label="Email"
          type="email"
          placeholder="name@email.com"
          autoComplete="email"
          required
          maxLength={254}
          error={errors.email}
        />
        <Field
          id={id("message")}
          name="message"
          label="Message"
          placeholder="Tell us what you are looking for"
          maxLength={2000}
          className="sm:col-span-2"
        />
      </div>

      <div className="js-field mt-[36px]">
        <div className="flex items-start gap-[15px]">
          <span className="relative mt-[3.5px] size-[16px] shrink-0">
            <input
              id={id("consent")}
              name="consent"
              type="checkbox"
              required
              aria-invalid={errors.consent ? "true" : undefined}
              aria-describedby={errors.consent ? id("consent-error") : undefined}
              className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none rounded-none border border-gold bg-transparent checked:bg-gold focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold-light"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="pointer-events-none absolute inset-0 hidden size-full peer-checked:block"
            >
              <path d="M4 8.5l2.5 2.5L12 5.5" fill="none" stroke="#0b2017" strokeWidth="1.6" />
            </svg>
          </span>
          <label
            htmlFor={id("consent")}
            className="cursor-pointer text-[13.75px] font-light leading-[23px] text-white"
          >
            I agree to be contacted by Hausen about my enquiry. My data will be handled in line with
            the{" "}
            <a
              href="/privacy-policy"
              target="_blank"
              rel="noopener"
              className="underline underline-offset-2 hover:text-gold-light"
            >
              Privacy Policy
            </a>{" "}
            and UAE data protection law.
          </label>
        </div>
        {errors.consent && (
          <span id={id("consent-error")} className={`${ERROR} pl-[31px]`}>
            {errors.consent}
          </span>
        )}
      </div>

      <div className="js-field mt-[36px]">
        <button
          type="submit"
          disabled={pending}
          className="flex h-[41px] w-full items-center justify-center bg-gold text-[10px] uppercase tracking-[0.2em] text-forest transition-colors btn-shine hover:bg-gold-light disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? "Sending…" : intent === "brochure" ? "Request brochure" : "Submit enquiry"}
        </button>
        <p aria-live="polite" className="empty:hidden">
          {state.status === "error" && <span className={ERROR}>{state.message}</span>}
        </p>
      </div>
    </form>
  );
}
