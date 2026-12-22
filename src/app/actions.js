"use server";

// Handles the enquiry form (Contact section and the pop-up).
//
// Enquiries are forwarded as JSON to the URL in ENQUIRY_WEBHOOK_URL (for example a CRM,
// Power Automate or Zapier endpoint). Keep that URL in the hosting environment, never in code.
// Personal data is never logged here, in line with UAE PDPL data-minimisation.

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { CHAT_OPTIONS } from "@/lib/chat-options";
import { validatePhone } from "@/lib/phone";
import { allowSubmission } from "@/lib/rate-limit";

const ROLES = { buyer: "Buyer / Investor", broker: "Broker / Agent" };
const INTENTS = { register: "Register interest", brochure: "Brochure request" };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const LIMITED = {
  status: "error",
  code: "limited",
  message:
    "You have sent several enquiries in a short time. Please try again in a few minutes or email info@hausen.ae.",
};

// The visitor's IP address, as passed on by Cloudflare in front of the server. Used only as
// the rate-limit key, never stored with the lead or forwarded.
async function visitorKey() {
  const h = await headers();
  return h.get("cf-connecting-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "";
}

function text(formData, name, max) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function submitEnquiry(prevState, formData) {
  // Honeypot: real visitors never see or fill this field.
  if (text(formData, "company", 100)) {
    return { status: "success" };
  }

  const values = {
    firstName: text(formData, "firstName", 80),
    lastName: text(formData, "lastName", 80),
    role: text(formData, "role", 20),
    phone: text(formData, "phone", 32),
    email: text(formData, "email", 254),
    message: text(formData, "message", 2000),
    consent: formData.get("consent") === "on",
    intent: text(formData, "intent", 20),
  };

  const errors = {};
  if (!values.firstName) errors.firstName = "Please enter your first name.";
  if (!values.lastName) errors.lastName = "Please enter your last name.";
  if (!ROLES[values.role]) errors.role = "Please choose one option.";
  const phone = validatePhone(values.phone);
  if (!phone.ok) errors.phone = values.phone ? phone.message : "Please enter your phone number.";
  if (!EMAIL_RE.test(values.email)) errors.email = "Please enter a valid email address.";
  if (!values.consent) errors.consent = "Please confirm you agree to be contacted.";

  if (Object.keys(errors).length > 0) {
    return { status: "invalid", errors };
  }

  if (!allowSubmission(await visitorKey())) return LIMITED;

  return forward({
    type: INTENTS[values.intent] ?? INTENTS.register,
    firstName: values.firstName,
    lastName: values.lastName,
    role: ROLES[values.role],
    phone: phone.e164,
    email: values.email,
    message: values.message,
    consent: true,
  });
}

// Sends one lead to the CRM webhook. Shared by the enquiry form and the chat assistant.
async function forward(lead) {
  const webhook = process.env.ENQUIRY_WEBHOOK_URL;
  if (!webhook) {
    return {
      status: "error",
      code: "not_connected",
      message:
        "Online enquiries are not connected yet. Please email info@hausen.ae or call +971 4 564 6387.",
    };
  }

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...lead, submittedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Webhook responded ${response.status}`);
  } catch {
    return {
      status: "error",
      code: "failed",
      message: "Sorry, we could not send your enquiry. Please try again or email info@hausen.ae.",
    };
  }

  return { status: "success" };
}

const NAME_RE = /^(?=.*\p{L}.*\p{L})[\p{L}\p{M}' .-]{2,80}$/u;

function pick(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// Checks a chat lead again on the server. Returns the CRM fields, or null if anything is off.
function chatLead(input) {
  const a = {
    role: pick(input?.role, 20),
    intent: pick(input?.intent, 60),
    client: pick(input?.client, 60),
    bedrooms: pick(input?.bedrooms, 30),
    budget: pick(input?.budget, 30),
    company: pick(input?.company, 120),
    firstName: pick(input?.firstName, 80),
    lastName: pick(input?.lastName, 80),
    phone: pick(input?.phone, 32),
    email: pick(input?.email, 254),
    page: pick(input?.page, 500),
  };
  const buyer = a.role === "buyer";
  const phone = validatePhone(a.phone);
  const valid =
    ROLES[a.role] &&
    NAME_RE.test(a.firstName) &&
    NAME_RE.test(a.lastName) &&
    phone.ok &&
    EMAIL_RE.test(a.email) &&
    CHAT_OPTIONS.bedrooms.includes(a.bedrooms) &&
    CHAT_OPTIONS.budget.includes(a.budget) &&
    (buyer ? CHAT_OPTIONS.intent.includes(a.intent) : CHAT_OPTIONS.client.includes(a.client) && a.company.length >= 2);
  if (!valid) return null;

  return {
    project: "Haus 99",
    source: "Hausen Website Chatbot",
    form_source: "chat",
    language: input?.lang === "ar" ? "Arabic" : "English",
    firstName: a.firstName,
    lastName: a.lastName,
    role: ROLES[a.role],
    phone: phone.e164,
    email: a.email,
    ...(buyer ? { buyingIntent: a.intent } : { clientStatus: a.client, company: a.company }),
    bedrooms: a.bedrooms,
    budget: a.budget,
    pageUrl: /^https?:\/\//.test(a.page) ? a.page : "",
    consent: true,
  };
}

const INVALID = {
  status: "error",
  code: "invalid",
  message: "Some details were missing. Please check them and try again.",
};

/** Lead from the floating chat assistant. Takes a plain object, validated again here. */
export async function submitChatLead(input) {
  const lead = chatLead(input);
  if (!lead) return INVALID;
  if (!allowSubmission(await visitorKey())) return LIMITED;

  // A short reference the visitor can quote to the sales team, for example H99-4K7Q2M.
  const reference = `H99-${randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()}`;
  const result = await forward({ type: "Chat assistant", reference, ...lead });
  return result.status === "success" ? { ...result, reference } : result;
}

/** Call-back time chosen after a chat lead was sent outside office hours. */
export async function requestCallback(input) {
  const lead = chatLead(input);
  const slot = pick(input?.slot, 60);
  const reference = pick(input?.reference, 12);
  if (!lead || !slot || !/^H99-[A-Z0-9]{6}$/.test(reference)) return INVALID;
  if (!allowSubmission(await visitorKey())) return LIMITED;

  return forward({ type: "Chat call-back request", reference, callbackSlot: slot, ...lead });
}
