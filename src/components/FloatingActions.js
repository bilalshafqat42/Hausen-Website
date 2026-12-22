"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import gsap from "gsap";
import { requestCallback, submitChatLead } from "@/app/actions";
import { CHAT_OPTIONS } from "@/lib/chat-options";
import { COPY } from "@/lib/chat-copy";

// Optional: digits of the sales WhatsApp number, set in the hosting environment.
// A UAE landline (+971 2/3/4/6/7/9) cannot take WhatsApp, so it is ignored: visitors then
// see Call buttons and the brochure download instead of a WhatsApp link that would not open.
const WHATSAPP_DIGITS = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
const WHATSAPP = /^971[234679]/.test(WHATSAPP_DIGITS) ? "" : WHATSAPP_DIGITS;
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
// At least two letters; letters, spaces, apostrophes, dots and hyphens only.
const NAME_RE = /^(?=.*\p{L}.*\p{L})[\p{L}\p{M}' .-]{2,80}$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const options = (list) => list.map((value) => ({ value }));

const ROLE_STEP = { key: "role", options: [{ value: "buyer" }, { value: "broker" }] };
const CONTACT = [
  { key: "firstName", input: "name" },
  { key: "lastName", input: "name" },
  { key: "phone", input: "phone" },
  { key: "email", input: "email" },
];

// Buyers answer eight short steps, brokers nine (they also give their company).
// The enquiry is sent as soon as the email is in.
const FLOWS = {
  buyer: [
    ROLE_STEP,
    { key: "intent", options: options(CHAT_OPTIONS.intent) },
    { key: "bedrooms", options: options(CHAT_OPTIONS.bedrooms) },
    { key: "budget", options: options(CHAT_OPTIONS.budget) },
    ...CONTACT,
  ],
  broker: [
    ROLE_STEP,
    { key: "client", options: options(CHAT_OPTIONS.client) },
    { key: "bedrooms", say: "bedroomsBroker", options: options(CHAT_OPTIONS.bedrooms) },
    { key: "budget", say: "budgetBroker", options: options(CHAT_OPTIONS.budget) },
    { key: "company", input: "company" },
    ...CONTACT,
  ],
};

const INTRO = ["intro1", "intro2", "role"];

// How the chat ends depends on how ready the visitor is. Ready visitors see Call first,
// those still shortlisting see WhatsApp first; everyone else gets the brochure.
const READY = {
  "Actively looking and ready to book": "call",
  "Yes, actively closing": "call",
  "Shortlisting options": "whatsapp",
  "Yes, shortlisting for them": "whatsapp",
};

// Dubai is UTC+4 all year (no daylight saving).
const dubaiNow = () => new Date(Date.now() + 4 * 3600e3);
const isWeekday = (day) => day >= 1 && day <= 5;
function inOfficeHours() {
  const now = dubaiNow();
  const hour = now.getUTCHours();
  return isWeekday(now.getUTCDay()) && hour >= 9 && hour < 17;
}

// Call-back times for the next working day (and later today, if there is still time).
function callSlots(lang) {
  const now = dubaiNow();
  const day = now.getUTCDay();
  const list = [];
  if (isWeekday(day) && now.getUTCHours() < 10) list.push([0, "10:00-12:00"]);
  if (isWeekday(day) && now.getUTCHours() < 15) list.push([0, "15:00-17:00"]);
  let ahead = 1;
  while (!isWeekday((day + ahead) % 7)) ahead += 1;
  list.push([ahead, "10:00-12:00"], [ahead, "15:00-17:00"]);

  const slots = list.map(([days, time]) => {
    const date = new Date(now.getTime() + days * 864e5);
    const name = (l) =>
      days === 0
        ? COPY[l].today
        : days === 1
          ? COPY[l].tomorrow
          : new Intl.DateTimeFormat(l === "ar" ? "ar-AE" : "en-GB", { weekday: "long", timeZone: "UTC" }).format(date);
    const stamp = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(date);
    const label = `${name(lang)} ${time}`;
    return {
      value: `${name("en")} ${stamp}, ${time} (Dubai time)`,
      label,
      say: lang === "en" && days < 2 ? label.toLowerCase() : label,
    };
  });
  const anytime = COPY[lang].anytime;
  return [...slots, { value: "Anytime", label: anytime, say: lang === "en" ? anytime.toLowerCase() : anytime }];
}

// What the visitor sees for a chosen answer, in the current language.
function optionLabel(t, key, value) {
  if (key === "role") return t.roles[value];
  return t.options[value] ?? value;
}

const sayKey = (step) => step.say ?? step.key;

const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

// Arabic-Indic and Persian digits typed on Arabic keyboards become 0-9.
const toLatinDigits = (value) =>
  value.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (d) => String((d.charCodeAt(0) & 0xf) % 10));

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Remembered for this visit only, so the chat does not pop up or nudge twice.
function once(key) {
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
  } catch {
    // Storage blocked: carry on.
  }
  return true;
}
const seen = (key) => {
  try {
    return Boolean(sessionStorage.getItem(key));
  } catch {
    return false;
  }
};

const ROUND_BUTTON =
  "grid size-14 place-items-center rounded-full border border-gold/60 bg-forest text-gold-light shadow-[0_10px_24px_rgba(0,0,0,0.28)] transition-colors hover:bg-[#063120] hover:text-white focus-visible:outline-offset-4";
const CARD_BUTTON = "grid h-10 place-items-center rounded-[8px] text-[12px] font-medium transition-colors";
const SOLID = `${CARD_BUTTON} bg-forest text-white hover:bg-[#063120] disabled:opacity-70`;
const OUTLINE = `${CARD_BUTTON} border border-forest/25 hover:border-forest disabled:opacity-70`;
const WHATSAPP_BUTTON = `${CARD_BUTTON} bg-[#1f7a3f] text-white hover:bg-[#176532]`;

/**
 * Floating buttons, bottom right: back to top, and a guided chat assistant that collects
 * a lead in a few taps and sends it to the same CRM webhook as the enquiry form.
 */
export default function FloatingActions() {
  const [showTop, setShowTop] = useState(false);
  const [lift, setLift] = useState(0);
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [answers, setAnswers] = useState({});
  const [stepIndex, setStepIndex] = useState(0);
  const [phase, setPhase] = useState("steps"); // steps | sending | done | error
  const [errorMessage, setErrorMessage] = useState("");
  const [reference, setReference] = useState("");
  const [close, setClose] = useState(null); // { mode: talk | schedule | nurture, first: call | whatsapp }
  const [booked, setBooked] = useState(null);
  const [bookError, setBookError] = useState("");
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
    setReference("");
    setClose(null);
    setBooked(null);
    setBookError("");
    botSay(INTRO);
  }, [botSay]);

  const openChat = useCallback(() => {
    setOpen(true);
    setTeaser(false);
    once("hausen-chat-seen");
    if (!started) {
      setStarted(true);
      botSay(INTRO);
    }
  }, [started, botSay]);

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

  // Once per visit: open the chat after 6 seconds on larger screens, and show a short
  // nudge after 15 seconds or 40% of the page. Never while the visitor is typing, or
  // over the enquiry pop-up or the menu, and never once they have opened the chat.
  useEffect(() => {
    if (started || seen("hausen-chat-seen")) return;
    const busy = () =>
      document.documentElement.classList.contains("is-loading") ||
      document.documentElement.style.overflow === "hidden" ||
      document.querySelector("dialog[open]") ||
      document.activeElement?.matches("input, textarea, select");

    const autoOpen = setTimeout(() => {
      if (!busy() && window.matchMedia("(min-width: 768px)").matches) openChat();
    }, 6000);

    let hide;
    const nudge = () => {
      if (busy() || !once("hausen-chat-teaser")) return;
      setTeaser(true);
      hide = setTimeout(() => setTeaser(false), 8000);
    };
    const nudgeTimer = setTimeout(nudge, 15000);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= 0.4) {
        window.removeEventListener("scroll", onScroll);
        nudge();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(autoOpen);
      clearTimeout(nudgeTimer);
      clearTimeout(hide);
      window.removeEventListener("scroll", onScroll);
    };
  }, [started, openChat]);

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
  }, [messages, typing, phase, stepIndex, booked]);

  const submit = (data) => {
    setPhase("sending");
    startTransition(async () => {
      const result = await submitChatLead({ ...data, lang, page: window.location.href });
      if (result.status === "success") {
        const first = READY[data.role === "broker" ? data.client : data.intent];
        setReference(result.reference);
        setClose({ mode: !first ? "nurture" : inOfficeHours() ? "talk" : "schedule", first });
        setPhase("done");
      } else {
        setErrorMessage(result.code ?? "failed");
        setPhase("error");
      }
    });
  };

  const answer = (value) => {
    push(
      step.options
        ? { from: "you", key: step.key, value }
        : { from: "you", text: value, ltr: step.key === "phone" || step.key === "email" },
    );
    const next = { ...answers, [step.key]: value };
    const nextFlow = FLOWS[next.role];
    const nextIndex = stepIndex + 1;
    setAnswers(next);
    setStepIndex(nextIndex);
    if (nextIndex < nextFlow.length) {
      botSay([sayKey(nextFlow[nextIndex])], { firstName: next.firstName });
    } else {
      submit(next);
    }
  };

  // Ask for the contact details again (brokers from their company name).
  const editDetails = () => {
    const index = flow.findIndex((s) => s.key === (answers.role === "broker" ? "company" : "firstName"));
    setStepIndex(index);
    setPhase("steps");
    setErrorMessage("");
    botSay([sayKey(flow[index])]);
  };

  const book = (slot) => {
    setBookError("");
    startTransition(async () => {
      const result = await requestCallback({ ...answers, lang, page: window.location.href, reference, slot: slot.value });
      if (result.status === "success") setBooked(slot);
      else setBookError(t.errors[result.code] ?? t.errors.failed);
    });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
  };

  const answered = phase === "steps" ? stepIndex : flow.length;
  const broker = answers.role === "broker";
  const waVars = { firstName: answers.firstName, company: answers.company, unit: optionLabel(t, "bedrooms", answers.bedrooms) };
  const callButton = (
    <a key="call" href={OFFICE_PHONE.href} className={close?.first === "call" ? SOLID : OUTLINE}>
      <span>
        {t.callNow} <bdi dir="ltr">{OFFICE_PHONE.label}</bdi>
      </span>
    </a>
  );
  const whatsappButton = (label, text) =>
    WHATSAPP && (
      <a key="wa" href={waLink(text)} target="_blank" rel="noopener noreferrer" className={WHATSAPP_BUTTON}>
        {label}
      </a>
    );

  return (
    <div
      className={`pointer-events-none fixed bottom-4 right-4 flex flex-col items-end gap-4 font-body sm:bottom-6 sm:right-6 ${open ? "z-[55]" : "z-40"}`}
    >
      {/* Chat panel: above the buttons on desktop, a bottom sheet on phones and tablets.
          While open it sits above the sticky header, so the menu button cannot cover it. */}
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
        className={`pointer-events-auto invisible flex-col overflow-clip ${lang === "ar" ? "font-arabic" : ""} bg-ivory text-forest shadow-[0_24px_60px_rgba(0,0,0,0.35)] outline-none max-md:fixed max-md:inset-x-3 max-md:bottom-3 max-md:h-[min(620px,calc(100dvh-24px))] md:h-[min(620px,calc(100dvh-120px))] md:w-[380px] md:origin-bottom-right ${open ? "flex" : "hidden"} border border-gold/50`}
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
              {step.input && step.input !== "phone" && (
                <TextStep key={`${step.key}-${messages.length}`} t={t} step={step} vars={answers} onDone={answer} />
              )}
            </div>
          )}

          {phase === "sending" && (
            <p role="status" className="mt-4 text-center text-[13px] text-forest/70">
              {t.sending}
            </p>
          )}

          {phase === "error" && (
            <div
              role="alert"
              className="mt-4 rounded-[12px] border border-[#9d2929]/30 bg-white p-5 text-center motion-safe:animate-[chat-in_0.35s_ease-out]"
            >
              <p className="text-[15px] font-medium">{t.errorTitle}</p>
              <p className="mt-2 text-[13px] leading-[1.5] text-[#9d2929]">{t.errors[errorMessage] ?? t.errors.failed}</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button type="button" onClick={editDetails} disabled={pending} className={OUTLINE}>
                  {t.editDetails}
                </button>
                <button type="button" onClick={() => submit(answers)} disabled={pending} className={SOLID}>
                  {pending ? t.sending : t.tryAgain}
                </button>
              </div>
            </div>
          )}

          {phase === "done" && close && (
            <div
              role="status"
              className="mt-4 rounded-[12px] border border-forest/15 bg-white p-5 text-center motion-safe:animate-[chat-in_0.35s_ease-out]"
            >
              <p className={`text-[20px] leading-tight ${lang === "ar" ? "font-medium" : "font-serif"}`}>
                {t.thanks(answers.firstName)}
              </p>

              {close.mode === "talk" && (
                <>
                  <p className="mt-2 text-[13px] leading-[1.5] text-forest/75">{t.talkNow[answers.role]}</p>
                  <div className="mt-4 flex flex-col gap-2">
                    {(close.first === "call"
                      ? [callButton, whatsappButton(t.whatsapp, t.wa[broker ? "brokerTalk" : "buyerTalk"](waVars))]
                      : [whatsappButton(t.whatsapp, t.wa[broker ? "brokerTalk" : "buyerTalk"](waVars)), callButton]
                    ).filter(Boolean)}
                  </div>
                </>
              )}

              {close.mode === "schedule" &&
                (booked ? (
                  <p className="mt-2 text-[13px] leading-[1.5] text-forest/75">{t.booked(booked.say)}</p>
                ) : (
                  <>
                    <p className="mt-2 text-[13px] leading-[1.5] text-forest/75">{t.schedule}</p>
                    <ul className="mt-4 flex flex-col gap-2">
                      {callSlots(lang).map((slot) => (
                        <li key={slot.value}>
                          <button type="button" onClick={() => book(slot)} disabled={pending} className={`${OUTLINE} w-full`}>
                            <bdi>{slot.label}</bdi>
                          </button>
                        </li>
                      ))}
                    </ul>
                    {pending && <p className="mt-2 text-[12px] text-forest/70">{t.booking}</p>}
                    {bookError && <p className="mt-2 text-[12px] text-[#9d2929]">{bookError}</p>}
                  </>
                ))}
              {close.mode === "schedule" && WHATSAPP && (
                <div className="mt-2 flex flex-col">
                  {whatsappButton(t.messageUs, t.wa[broker ? "brokerTalk" : "buyerTalk"](waVars))}
                </div>
              )}

              {close.mode === "nurture" &&
                (WHATSAPP ? (
                  <>
                    <p className="mt-2 text-[13px] leading-[1.5] text-forest/75">{t.nurture[answers.role]}</p>
                    <div className="mt-4 flex flex-col">
                      {whatsappButton(t.nurtureButton[answers.role], t.wa[broker ? "brokerNurture" : "buyerNurture"](waVars))}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="mt-2 text-[13px] leading-[1.5] text-forest/75">{t.nurtureNoWhatsapp}</p>
                    <a href="/brochure" download className={`${SOLID} mt-4`}>
                      {t.downloadBrochure}
                    </a>
                  </>
                ))}

              <p className="mt-4 text-[12px] text-forest/60">
                {t.reference}: <bdi dir="ltr" className="font-medium text-forest">{reference}</bdi>
              </p>
              <button
                type="button"
                onClick={restart}
                className="mt-2 h-10 text-[12px] font-medium text-forest/70 underline-offset-4 hover:underline"
              >
                {t.startNew}
              </button>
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
          {teaser && !open && (
            <button
              type="button"
              onClick={openChat}
              className="absolute bottom-[calc(100%+12px)] right-0 whitespace-nowrap rounded-full bg-forest px-4 py-2 text-[12px] font-medium text-white shadow-lg motion-safe:animate-[chat-in_0.35s_ease-out]"
            >
              {t.teaser}
            </button>
          )}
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

const FIELD =
  "h-11 w-full rounded-[10px] border border-forest/25 bg-white px-3.5 text-[16px] font-light outline-none transition-colors placeholder:text-forest/60 focus:border-gold";
const CONTINUE =
  "h-10 rounded-full bg-forest px-5 text-[12px] font-medium text-white transition-colors hover:bg-[#063120]";

// Free-text steps: first and last name, company and email.
const TEXT_STEPS = {
  firstName: { test: (v) => NAME_RE.test(v), error: "name", max: 80, autoComplete: "given-name" },
  lastName: { test: (v) => NAME_RE.test(v), error: "name", max: 80, autoComplete: "family-name" },
  company: { test: (v) => v.length >= 2, error: "company", max: 120, autoComplete: "organization" },
  email: { test: (v) => EMAIL_RE.test(v), error: "email", max: 254, autoComplete: "email", type: "email" },
};

function TextStep({ t, step, vars, onDone }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const rule = TEXT_STEPS[step.key];
  const id = `chat-${step.key}`;

  const submit = (event) => {
    event.preventDefault();
    const v = value.trim().replace(/\s+/g, " ");
    if (!rule.test(v)) {
      setError(t.errors[rule.error]);
      return;
    }
    onDone(v.slice(0, rule.max));
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-2">
      <label htmlFor={id} className="sr-only">
        {t.say[sayKey(step)](vars)}
      </label>
      <input
        id={id}
        type={rule.type ?? "text"}
        inputMode={rule.type}
        dir={rule.type === "email" ? "ltr" : undefined}
        autoFocus
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError("");
        }}
        autoComplete={rule.autoComplete}
        maxLength={rule.max}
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
