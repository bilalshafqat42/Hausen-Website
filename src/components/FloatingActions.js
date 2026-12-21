"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import gsap from "gsap";
import { submitChatLead } from "@/app/actions";
import { CHAT_OPTIONS } from "@/lib/chat-options";
import { COPY } from "@/lib/chat-copy";

// Optional: digits of the sales WhatsApp number, set in the hosting environment.
const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
const OFFICE_PHONE = { label: "+971 4 564 6387", href: "tel:+97145646387" };

const COUNTRIES = [
  ["AE", "+971", "United Arab Emirates"],
  ["SA", "+966", "Saudi Arabia"],
  ["RU", "+7", "Russia"],
  ["GB", "+44", "United Kingdom"],
  ["IN", "+91", "India"],
  ["EG", "+20", "Egypt"],
  ["BH", "+973", "Bahrain"],
  ["KW", "+965", "Kuwait"],
  ["OM", "+968", "Oman"],
  ["QA", "+974", "Qatar"],
  ["JO", "+962", "Jordan"],
  ["LB", "+961", "Lebanon"],
  ["PK", "+92", "Pakistan"],
  ["CN", "+86", "China"],
  ["KZ", "+7", "Kazakhstan"],
  ["DE", "+49", "Germany"],
  ["FR", "+33", "France"],
  ["IT", "+39", "Italy"],
  ["NL", "+31", "Netherlands"],
  ["RO", "+40", "Romania"],
  ["GE", "+995", "Georgia"],
  ["US", "+1", "United States / Canada"],
];
const QUICK_COUNTRIES = ["AE", "SA", "RU", "GB", "IN", "EG"];
const NAME_RE = /^[\p{L}\p{M}' .-]{1,80}$/u;

const options = (list) => list.map((value) => ({ value }));

const ROLE_STEP = { key: "role", options: [{ value: "buyer" }, { value: "broker" }] };
const FIRST_NAME = { key: "firstName", input: "name" };
const LAST_NAME = { key: "lastName", input: "name" };
const PHONE = { key: "phone", input: "phone" };

// Buyers: seven short steps (role, intent, bedrooms, budget, first name, last name, phone); brokers get their own short path.
const FLOWS = {
  buyer: [
    ROLE_STEP,
    { key: "intent", options: options(CHAT_OPTIONS.intent) },
    { key: "bedrooms", options: options(CHAT_OPTIONS.bedrooms) },
    { key: "budget", options: options(CHAT_OPTIONS.budget) },
    FIRST_NAME,
    LAST_NAME,
    PHONE,
  ],
  broker: [
    ROLE_STEP,
    { key: "client", options: options(CHAT_OPTIONS.client) },
    FIRST_NAME,
    LAST_NAME,
    { key: "agency", input: "agency" },
    PHONE,
  ],
};

const INTRO = ["intro1", "intro2", "role"];

// What the visitor sees for a chosen answer, in the current language.
function optionLabel(t, key, value) {
  if (key === "role") return t.roles[value];
  return t.options[value] ?? value;
}

// Arabic-Indic and Persian digits typed on Arabic keyboards become 0-9.
const toLatinDigits = (value) =>
  value.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (d) => String((d.charCodeAt(0) & 0xf) % 10));

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const ROUND_BUTTON =
  "grid size-14 place-items-center rounded-full border border-gold/60 bg-forest text-gold-light shadow-[0_10px_24px_rgba(0,0,0,0.28)] transition-colors hover:bg-[#063120] hover:text-white focus-visible:outline-offset-4";

/**
 * Floating buttons, bottom right: back to top, and a guided chat assistant that collects
 * a lead in a few taps and sends it to the same CRM webhook as the enquiry form.
 */
export default function FloatingActions() {
  const [showTop, setShowTop] = useState(false);
  const [lift, setLift] = useState(0);
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [answers, setAnswers] = useState({});
  const [stepIndex, setStepIndex] = useState(0);
  const [phase, setPhase] = useState("steps"); // steps | review | done | error
  const [errorMessage, setErrorMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const [lang, setLang] = useState("en");
  const t = COPY[lang];

  const panelRef = useRef(null);
  const toggleRef = useRef(null);
  const logRef = useRef(null);
  const timers = useRef([]);
  const generation = useRef(0);
  const nextId = useRef(0);

  const flow = FLOWS[answers.role] ?? FLOWS.buyer;
  const step = phase === "steps" ? flow[stepIndex] : null;

  // Back-to-top appears once the visitor has scrolled past the hero.
  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > window.innerHeight * 0.8);
      // At the very top, sit above the hero's bottom bar instead of covering it.
      const bar = document.querySelector('[data-intro="bar"]');
      const covers = bar && window.scrollY < 40 && bar.getBoundingClientRect().bottom > window.innerHeight - 100;
      setLift(covers ? bar.offsetHeight + 16 : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const push = useCallback((message) => {
    nextId.current += 1;
    const id = nextId.current;
    setMessages((list) => [...list, { id, ...message }]);
  }, []);

  // The assistant "types" each line, one after another.
  const botSay = useCallback(
    (keys, vars, after) => {
      const gen = generation.current;
      const gap = reduceMotion() ? 120 : 650;
      setTyping(true);
      keys.forEach((key, i) => {
        const timer = setTimeout(() => {
          if (gen !== generation.current) return;
          push({ from: "bot", key, vars });
          if (i === keys.length - 1) {
            setTyping(false);
            after?.();
          }
        }, gap * (i + 1));
        timers.current.push(timer);
      });
    },
    [push],
  );

  const restart = useCallback(() => {
    generation.current += 1;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setMessages([]);
    setAnswers({});
    setStepIndex(0);
    setPhase("steps");
    setErrorMessage("");
    botSay(INTRO);
  }, [botSay]);

  const openChat = () => {
    setOpen(true);
    if (!started) {
      setStarted(true);
      botSay(INTRO);
    }
  };

  const closeChat = useCallback(() => {
    const panel = panelRef.current;
    const done = () => {
      setOpen(false);
      // Wait a frame: on phones the toggle is hidden until the panel has closed.
      requestAnimationFrame(() => toggleRef.current?.focus());
    };
    if (!panel || reduceMotion()) return done();
    gsap.to(panel, {
      autoAlpha: 0,
      y: 20,
      scale: 0.97,
      duration: 0.28,
      ease: "power2.in",
      onComplete: done,
    });
  }, []);

  // Animate the panel in and move focus into it.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    // Visible straight away (only opacity animates) so focus can move into the panel.
    gsap.set(panel, { visibility: "visible" });
    const tween = reduceMotion()
      ? gsap.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 0.15 })
      : gsap.fromTo(
          panel,
          { opacity: 0, y: 28, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.out" },
        );
    panel.focus({ preventScroll: true });
    return () => tween.kill();
  }, [open]);

  // Keep the newest message in view.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTo({ top: log.scrollHeight, behavior: reduceMotion() ? "auto" : "smooth" });
  }, [messages, typing, phase, stepIndex]);

  const answer = (value) => {
    push(step.options ? { from: "you", key: step.key, value } : { from: "you", text: value, ltr: step.key === "phone" });
    const next = { ...answers, [step.key]: value };
    const nextFlow = FLOWS[next.role];
    const nextIndex = stepIndex + 1;
    setAnswers(next);
    setStepIndex(nextIndex);
    if (nextIndex < nextFlow.length) {
      botSay([nextFlow[nextIndex].key], { firstName: next.firstName });
    } else {
      setPhase("waiting");
      botSay(["review"], undefined, () => setPhase("review"));
    }
  };

  const submit = () => {
    startTransition(async () => {
      const result = await submitChatLead({ ...answers, lang });
      if (result.status === "success") {
        setPhase("done");
      } else {
        setErrorMessage(result.code ?? "failed");
        setPhase("error");
      }
    });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
  };

  const answered = phase === "steps" ? stepIndex : flow.length;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-40 flex flex-col items-end gap-4 font-body sm:bottom-6 sm:right-6">
      {/* Chat panel: above the buttons on desktop, a bottom sheet on phones and tablets. */}
      <section
        ref={panelRef}
        id="chat-panel"
        role="dialog"
        aria-labelledby="chat-title"
        lang={lang}
        dir={t.dir}
        tabIndex={-1}
        inert={!open}
        onKeyDown={(event) => event.key === "Escape" && closeChat()}
        className={`pointer-events-auto invisible flex-col overflow-hidden ${lang === "ar" ? "font-arabic" : ""} bg-ivory text-forest shadow-[0_24px_60px_rgba(0,0,0,0.35)] outline-none max-md:fixed max-md:inset-x-3 max-md:bottom-3 max-md:h-[min(620px,calc(100dvh-24px))] md:h-[min(620px,calc(100dvh-120px))] md:w-[380px] md:origin-bottom-right ${open ? "flex" : "hidden"} border border-gold/50`}
      >
        <header className="flex items-center gap-2 border-b border-gold/30 bg-forest px-4 py-3 text-white">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/60">
            <Image src="/logo/hausen-mark-white.svg" alt="" width={18} height={19} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="chat-title" dir="ltr" className="truncate text-[15px] font-medium leading-tight rtl:text-right">
              {t.title}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-[12px] font-light text-white/75">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-gold-light" />
              {t.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            aria-label={t.switchAria}
            lang={lang === "en" ? "ar" : "en"}
            className={`h-7 shrink-0 rounded-full border border-gold/60 px-2.5 text-[11px] font-medium text-gold-light transition-colors hover:bg-gold hover:text-forest ${lang === "en" ? "font-arabic" : "font-body"}`}
          >
            {t.switchLabel}
          </button>
          <button
            type="button"
            onClick={restart}
            className="grid size-8 shrink-0 place-items-center rounded-full text-white/70 transition-colors hover:text-gold-light"
            aria-label={t.restart}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={closeChat}
            className="grid size-8 shrink-0 place-items-center rounded-full text-white/70 transition-colors hover:text-gold-light"
            aria-label={t.close}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        {/* Progress */}
        <div
          role="progressbar"
          aria-label={t.progress}
          aria-valuemin={0}
          aria-valuemax={flow.length}
          aria-valuenow={answered}
          className="flex justify-center gap-1.5 border-b border-gold/20 py-2.5"
        >
          {flow.map((s, i) => (
            <span
              key={s.key}
              className={`size-1.5 rounded-full transition-colors ${i < answered ? "bg-forest" : "bg-forest/20"}`}
            />
          ))}
        </div>

        {/* Conversation */}
        <div ref={logRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <ol role="log" aria-live="polite" className="flex flex-col gap-3">
            {messages.map((m) => (
              <li
                key={m.id}
                className={`motion-safe:animate-[chat-in_0.35s_ease-out] max-w-[85%] px-3.5 py-2.5 text-[14px] leading-[1.45] ${
                  m.from === "bot"
                    ? "self-start rounded-[14px] rounded-es-[4px] bg-sand"
                    : "self-end rounded-[14px] rounded-ee-[4px] bg-forest text-white"
                }`}
              >
                <span className="sr-only">{m.from === "bot" ? t.botPrefix : t.youPrefix}</span>
                {m.from === "bot" ? (
                  t.say[m.key](m.vars ?? {})
                ) : m.key ? (
                  optionLabel(t, m.key, m.value)
                ) : (
                  <bdi dir={m.ltr ? "ltr" : undefined}>{m.text}</bdi>
                )}
              </li>
            ))}
          </ol>

          {typing && (
            <p className="mt-3 flex w-fit items-center gap-1 rounded-[14px] bg-sand px-3.5 py-3">
              <span className="sr-only">{t.typing}</span>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="size-1.5 rounded-full bg-forest/45 motion-safe:animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </p>
          )}

          {!typing && step && (
            <div className="mt-4 motion-safe:animate-[chat-in_0.35s_ease-out]">
              {step.options && (
                <ul className="flex flex-col gap-2">
                  {step.options.map((o) => (
                    <li key={o.value}>
                      <button
                        type="button"
                        onClick={() => answer(o.value)}
                        className="flex w-full items-center justify-between rounded-[10px] border border-forest/20 bg-white px-3.5 py-2.5 text-start text-[14px] font-medium transition-colors hover:border-gold hover:bg-gold/10"
                      >
                        {optionLabel(t, step.key, o.value)}
                        <span aria-hidden="true" className="text-gold-deep rtl:rotate-180">›</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {step.input === "phone" && <PhoneStep t={t} onDone={answer} />}
              {(step.input === "name" || step.input === "agency") && (
                <TextStep key={step.key} t={t} step={step} vars={answers} onDone={answer} />
              )}
            </div>
          )}

          {phase === "review" && (
            <div className="mt-4 rounded-[12px] border border-forest/15 bg-white p-4 motion-safe:animate-[chat-in_0.35s_ease-out]">
              <dl>
                {reviewRows(t, answers).map(([label, value, ltr]) => (
                  <div key={label} className="grid grid-cols-[96px_1fr] gap-2 border-b border-forest/10 py-2 text-[12.5px] last:border-0">
                    <dt className="font-medium text-forest/60">{label}</dt>
                    <dd className="break-words">
                      <bdi dir={ltr ? "ltr" : undefined}>{value}</bdi>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={restart}
                  disabled={pending}
                  className="h-10 rounded-[8px] border border-forest/25 text-[12px] font-medium transition-colors hover:border-forest"
                >
                  {t.edit}
                </button>
                <button
                  type="button"
                  onClick={submit}
                  disabled={pending}
                  className="h-10 rounded-[8px] bg-forest text-[12px] font-medium text-white transition-colors hover:bg-[#063120] disabled:opacity-70"
                >
                  {pending ? t.sending : t.send}
                </button>
              </div>
            </div>
          )}

          {(phase === "done" || phase === "error") && (
            <div
              role="status"
              className="mt-4 rounded-[12px] border border-forest/15 bg-white p-5 text-center motion-safe:animate-[chat-in_0.35s_ease-out]"
            >
              {phase === "done" ? (
                <>
                  <p className={`text-[22px] leading-tight ${lang === "ar" ? "font-medium" : "font-serif"}`}>
                    {t.thanks(answers.firstName)}
                  </p>
                  <p className="mt-2 text-[13px] leading-[1.5] text-forest/75">{t.followUp}</p>
                </>
              ) : (
                <p className="text-[13px] leading-[1.5] text-[#9d2929]">
                  {t.errors[errorMessage] ?? t.errors.failed}
                </p>
              )}
              <div className="mt-4 flex flex-col gap-2">
                {phase === "error" && (
                  <button
                    type="button"
                    onClick={submit}
                    disabled={pending}
                    className="h-10 rounded-[8px] bg-forest text-[12px] font-medium text-white disabled:opacity-70"
                  >
                    {pending ? t.sending : t.tryAgain}
                  </button>
                )}
                {WHATSAPP ? (
                  <a
                    href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t.whatsappText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid h-10 place-items-center rounded-[8px] bg-[#1f7a3f] text-[12px] font-medium text-white transition-colors hover:bg-[#176532]"
                  >
                    {t.whatsapp}
                  </a>
                ) : (
                  <a
                    href={OFFICE_PHONE.href}
                    className="grid h-10 place-items-center rounded-[8px] border border-forest/25 text-[12px] font-medium transition-colors hover:border-forest"
                  >
                    <span>
                      {t.call} <bdi dir="ltr">{OFFICE_PHONE.label}</bdi>
                    </span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={restart}
                  className="h-10 text-[12px] font-medium text-forest/70 underline-offset-4 hover:underline"
                >
                  {t.restart}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* The two round buttons */}
      <div
        data-intro="float"
        style={{ transform: `translateY(${open ? 0 : -lift}px)` }}
        className={`flex items-center gap-3 transition-transform duration-500 ease-out ${open ? "max-md:hidden" : ""}`}
      >
        <button
          type="button"
          onClick={scrollToTop}
          aria-label={t.backToTop}
          tabIndex={showTop ? 0 : -1}
          aria-hidden={!showTop}
          className={`${ROUND_BUTTON} transition-[opacity,transform] duration-300 ${
            showTop ? "pointer-events-auto opacity-100" : "pointer-events-none translate-y-3 opacity-0"
          }`}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M6 15l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="group relative pointer-events-auto">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-forest px-4 py-2 text-[12px] font-medium text-white opacity-0 shadow-lg transition-opacity duration-300 group-hover:opacity-100 max-md:hidden"
          >
            {t.talk}
          </span>
          <button
            ref={toggleRef}
            type="button"
            onClick={open ? closeChat : openChat}
            aria-expanded={open}
            aria-controls="chat-panel"
            aria-label={open ? t.close : t.talk}
            className={ROUND_BUTTON}
          >
            {open ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path
                  d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"
                  strokeLinejoin="round"
                />
                <path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function reviewRows(t, a) {
  const label = (key) => optionLabel(t, key, a[key]);
  const rows = [[t.review.role, label("role")]];
  if (a.role === "broker") {
    rows.push([t.review.client, label("client")], [t.review.agency, a.agency]);
  } else {
    rows.push(
      [t.review.intent, label("intent")],
      [t.review.bedrooms, label("bedrooms")],
      [t.review.budget, label("budget")],
    );
  }
  rows.push([t.review.name, `${a.firstName} ${a.lastName}`], [t.review.phone, a.phone, true]);
  return rows;
}

const FIELD =
  "h-11 w-full rounded-[10px] border border-forest/25 bg-white px-3.5 text-[16px] font-light outline-none transition-colors placeholder:text-forest/60 focus:border-gold";
const CONTINUE =
  "h-10 rounded-full bg-forest px-5 text-[12px] font-medium text-white transition-colors hover:bg-[#063120]";

function TextStep({ t, step, vars, onDone }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const isName = step.input === "name";
  const id = `chat-${step.key}`;

  const submit = (event) => {
    event.preventDefault();
    const v = value.trim().replace(/\s+/g, " ");
    if (isName ? !NAME_RE.test(v) : v.length < 2) {
      setError(isName ? t.errors.name : t.errors.agency);
      return;
    }
    onDone(v.slice(0, isName ? 80 : 120));
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-2">
      <label htmlFor={id} className="sr-only">
        {t.say[step.key](vars)}
      </label>
      <input
        id={id}
        autoFocus
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError("");
        }}
        autoComplete={step.key === "firstName" ? "given-name" : step.key === "lastName" ? "family-name" : "organization"}
        maxLength={isName ? 80 : 120}
        placeholder={t.placeholders[step.key]}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={FIELD}
      />
      {error && (
        <p id={`${id}-error`} className="text-[12px] text-[#9d2929]">
          {error}
        </p>
      )}
      <button type="submit" className={`${CONTINUE} self-end`}>
        {t.continue}
      </button>
    </form>
  );
}

function PhoneStep({ t, onDone }) {
  const [country, setCountry] = useState("AE");
  const [number, setNumber] = useState("");
  const [error, setError] = useState("");
  const dial = COUNTRIES.find(([code]) => code === country)[1];

  const submit = (event) => {
    event.preventDefault();
    const digits = toLatinDigits(number).replace(/\D/g, "").replace(/^0+/, "");
    if (digits.length < 6 || digits.length > 14) {
      setError(t.errors.phone);
      return;
    }
    onDone(`${dial} ${digits}`);
  };

  return (
    <form onSubmit={submit} noValidate className="rounded-[12px] border border-forest/15 bg-white p-3.5">
      <div className="flex flex-wrap gap-1.5" dir="ltr" role="group" aria-label={t.quickCountry}>
        {QUICK_COUNTRIES.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setCountry(code)}
            aria-pressed={country === code}
            className={`h-8 rounded-full border px-2.5 text-[11px] font-semibold transition-colors ${
              country === code ? "border-forest bg-forest text-white" : "border-forest/20 hover:border-forest"
            }`}
          >
            {code}
          </button>
        ))}
      </div>
      <div dir="ltr" className="mt-3 flex gap-2">
        <label htmlFor="chat-country" className="sr-only">
          {t.countryCode}
        </label>
        <select
          id="chat-country"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="h-11 w-[92px] shrink-0 rounded-[10px] border border-forest/25 bg-white px-2 text-[14px] outline-none focus:border-gold"
        >
          {COUNTRIES.map(([code, dial, name]) => (
            <option key={code} value={code} aria-label={`${name} ${dial}`}>
              {code} {dial}
            </option>
          ))}
        </select>
        <label htmlFor="chat-phone" className="sr-only">
          {t.phoneLabel}
        </label>
        <input
          id="chat-phone"
          type="tel"
          inputMode="tel"
          autoFocus
          autoComplete="tel-national"
          value={number}
          onChange={(e) => {
            setNumber(e.target.value);
            setError("");
          }}
          maxLength={20}
          placeholder="50 123 4567"
          aria-invalid={error ? true : undefined}
          aria-describedby={`chat-phone-note${error ? " chat-phone-error" : ""}`}
          className={FIELD}
        />
      </div>
      {error && (
        <p id="chat-phone-error" className="mt-2 text-[12px] text-[#9d2929]">
          {error}
        </p>
      )}
      <p id="chat-phone-note" className="mt-3 text-[12px] leading-[1.45] text-forest/70">
        {t.consent}
      </p>
      <div className="mt-3 flex justify-end">
        <button type="submit" className={CONTINUE}>
          {t.continue}
        </button>
      </div>
    </form>
  );
}
