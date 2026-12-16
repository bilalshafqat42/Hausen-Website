"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { submitEnquiry } from "@/app/actions";
import { countryForPhone } from "@/lib/dial-codes";

const LABEL = "block font-body text-[10px] font-medium uppercase leading-none tracking-[0.18em] text-gold-pale";
const INPUT =
  "mt-[17px] block h-[37px] w-full rounded-none border-0 border-b border-white bg-transparent p-0 pb-[16px] font-body text-[16px] font-light leading-[20px] text-white placeholder:text-white/85 focus:border-gold-light focus:outline-none focus-visible:outline-none aria-[invalid=true]:border-[#f2a08f]";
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
 * Phone field with the flag of the country whose dialling code has been typed.
 * Empty, it shows the UAE flag faintly to match the +971 placeholder; a number without an
 * international prefix shows a globe, as its country cannot be told.
 */
function PhoneField({ id, error }) {
  const inputRef = useRef(null);
  const [value, setValue] = useState("");
  const country = countryForPhone(value);
  const errorId = `${id}-error`;

  // The form is cleared after it is sent; clear the flag with it.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const clear = () => setValue("");
    form.addEventListener("reset", clear);
    return () => form.removeEventListener("reset", clear);
  }, []);

  const flag = country?.iso ?? (value.trim() ? null : "AE");
  return (
    <div className="js-field">
      <label htmlFor={id} className={LABEL}>
        Phone
      </label>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-[3px] flex h-[14px] w-[21px] items-center justify-center"
        >
          {flag ? (
            // eslint-disable-next-line @next/next/no-img-element -- tiny local SVG, nothing to optimise
            <img
              key={flag}
              src={`/flags/${flag}.svg`}
              alt=""
              width={21}
              height={14}
              className={`h-[14px] w-[21px] rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(255,255,255,0.25)] motion-safe:animate-[flag-in_0.25s_ease-out] ${country ? "" : "opacity-50"}`}
            />
          ) : (
            <svg viewBox="0 0 16 16" className="size-[15px] text-white/70" fill="none" stroke="currentColor" strokeWidth="1.1">
              <circle cx="8" cy="8" r="6.5" />
              <path d="M1.5 8h13M8 1.5c1.8 1.9 2.7 4 2.7 6.5S9.8 12.6 8 14.5M8 1.5C6.2 3.4 5.3 5.5 5.3 8s.9 4.6 2.7 6.5" />
            </svg>
          )}
        </span>
        <input
          ref={inputRef}
          id={id}
          name="phone"
          type="tel"
          placeholder="+971"
          autoComplete="tel"
          inputMode="tel"
          required
          maxLength={25}
          onChange={(event) => setValue(event.target.value)}
          className={`${INPUT} pl-[33px]`}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={[country && `${id}-country`, error && errorId].filter(Boolean).join(" ") || undefined}
        />
        {country && (
          <span id={`${id}-country`} className="sr-only">
            {country.name}
          </span>
        )}
      </div>
      {error && (
        <span id={errorId} className={ERROR}>
          {error}
        </span>
      )}
    </div>
  );
}

/**
 * Enquiry form shared by the Contact section and the pop-up.
 * `idPrefix` keeps element ids unique when the form appears more than once on the page.
 */
export default function EnquiryForm({ idPrefix, intent = "register" }) {
  const [state, formAction, pending] = useActionState(submitEnquiry, { status: "idle" });
  const errors = state.status === "invalid" ? state.errors : {};
  const id = (name) => `${idPrefix}-${name}`;

  if (state.status === "success") {
    return (
      <div role="status" className="js-field py-10 font-body text-white">
        <p className={LABEL}>Thank you</p>
        <p className="mt-5 text-[18px] font-light leading-[30px]">
          {intent === "brochure"
            ? "Your request has been received. Our team will send you the Haus 99 brochure shortly."
            : "Your enquiry has been received. One of our property advisors will be in touch shortly."}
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
                <span className="flex h-[40px] items-center rounded-full border border-white px-[19px] text-[10px] font-medium uppercase leading-none tracking-[0.18em] text-white transition-colors peer-checked:border-gold peer-checked:bg-gold peer-checked:text-forest peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-gold-light">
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
          className="flex h-[50px] w-full items-center justify-center bg-gold text-[10px] font-medium uppercase tracking-[0.24em] text-forest transition-colors hover:bg-gold-light disabled:cursor-wait disabled:opacity-70"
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
