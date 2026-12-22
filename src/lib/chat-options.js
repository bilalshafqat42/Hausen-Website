// Answer options for the floating chat assistant. Shared by the chat (to show them) and the
// server action (to accept only these), so the CRM never receives free text in these fields.
// Unit types follow the Haus 99 brochure. Budget bands are placeholders until pricing is confirmed.
export const CHAT_OPTIONS = {
  intent: [
    "Actively looking and ready to book",
    "Shortlisting options",
    "Gathering information",
    "Not planning yet",
  ],
  bedrooms: ["Studio", "1 Bedroom", "2 Bedrooms", "3 or 4 Bedroom Duplex / Townhouse"],
  budget: ["AED 500K to AED 1M", "AED 1M to AED 2M", "AED 2M to AED 3M", "AED 3M and above"],
  client: [
    "Yes, actively closing",
    "Yes, shortlisting for them",
    "Building my knowledge",
    "Just registering",
  ],
};
