"use server";

// Handles the enquiry form (Contact section and the pop-up).
//
// Enquiries are forwarded as JSON to the URL in ENQUIRY_WEBHOOK_URL (for example a CRM,
// Power Automate or Zapier endpoint). Keep that URL in the hosting environment, never in code.
// Personal data is never logged here, in line with UAE PDPL data-minimisation.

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
    "You have sent several enquiries in a short time. Please try again in a few minutes or email sales@refinedubai.com.",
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
        "Online enquiries are not connected yet. Please email sales@refinedubai.com or call +971 4 564 6387.",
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
      message: "Sorry, we could not send your enquiry. Please try again or email sales@refinedubai.com.",
    };
  }

  return { status: "success" };
}

const NAME_RE = /^[\p{L}\p{M}' .-]{1,80}$/u;

function pick(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Lead from the floating chat assistant. Takes a plain object, validated again here. */
export async function submitChatLead(input) {
  const lead = {
    role: pick(input?.role, 20),
    intent: pick(input?.intent, 60),
    bedrooms: pick(input?.bedrooms, 30),
    budget: pick(input?.budget, 30),
    client: pick(input?.client, 60),
    agency: pick(input?.agency, 120),
    firstName: pick(input?.firstName, 80),
    lastName: pick(input?.lastName, 80),
    phone: pick(input?.phone, 32),
    lang: input?.lang === "ar" ? "Arabic" : "English",
  };

  const buyer = lead.role === "buyer";
  const phone = validatePhone(lead.phone);
  const valid =
    ROLES[lead.role] &&
    NAME_RE.test(lead.firstName) &&
    NAME_RE.test(lead.lastName) &&
    phone.ok &&
    (buyer
      ? CHAT_OPTIONS.intent.includes(lead.intent) &&
        CHAT_OPTIONS.bedrooms.includes(lead.bedrooms) &&
        CHAT_OPTIONS.budget.includes(lead.budget)
      : CHAT_OPTIONS.client.includes(lead.client));

  if (!valid) {
    return {
      status: "error",
      code: "invalid",
      message: "Some details were missing. Please start again.",
    };
  }

  if (!allowSubmission(await visitorKey())) return LIMITED;

  return forward({
    type: "Chat assistant",
    language: lead.lang,
    firstName: lead.firstName,
    lastName: lead.lastName,
    role: ROLES[lead.role],
    phone: phone.e164,
    ...(buyer
      ? { buyingIntent: lead.intent, bedrooms: lead.bedrooms, budget: lead.budget }
      : { clientStatus: lead.client, agency: lead.agency }),
    consent: true,
  });
}
