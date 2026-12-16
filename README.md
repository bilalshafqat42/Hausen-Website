# Hausen Developments landing page

Marketing site for Hausen Developments, built with Next.js 16 (App Router), JavaScript and Tailwind CSS 4.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

Other scripts: `npm run build`, `npm start`, `npm run lint`.

## Configuration

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Live domain, e.g. `https://example.com`. Used for share images, canonical URL, `robots.txt` and `sitemap.xml`. Set it in the hosting provider before going live. |
| `ENQUIRY_WEBHOOK_URL` | Server-only URL that receives enquiry form and chat assistant submissions as JSON (for example a CRM, Power Automate or Zapier webhook). Until it is set, the form shows visitors the email and phone number instead. Keep it secret: set it in the hosting provider, never in code. |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional. Sales WhatsApp number in international format (for example 9715XXXXXXXX). When set, the chat assistant offers "Continue on WhatsApp" after a lead is sent; otherwise it offers the office phone number. Public by design, set before building. |

## Project structure

```
src/
  app/            layout, page, actions.js (enquiry Server Action), icons, share image, robots.js, sitemap.js
  components/     one file per page section, plus Header, Footer, EnquiryForm, EnquiryModal (GSAP pop-up) and FloatingActions (back to top and chat assistant)
  fonts/          WOFF2 web fonts (loaded with next/font/local)
  fonts/source/   original font files (masters, not served)
  lib/site.js     site name, description and URL
  lib/chat-options.js  chat assistant answer options (bedrooms and budget bands are placeholders until confirmed)
  lib/chat-copy.js     every chat assistant line in English and Arabic (Arabic to be reviewed by a native copywriter)
public/images/    section photography and the gold logo
public/logo/      white logo and H mark (SVG)
public/portfolio/ project photography
```

Page order (matches the full-page Figma): Hero, About, At a Glance, Global Footprint, Our Approach, Vision and Mission, Rooted in Experience, Principles, Haus 99, Destination, Register Interest / Contact, Footer.

Any link or button with `data-enquiry="register"` or `data-enquiry="brochure"` opens the enquiry pop-up. Without JavaScript it falls back to the form in the Contact section (`#register`).

## Brand

- Fonts: Inter (body copy and labels, `font-body`), Mangabird Sans (navigation, hero and small capitals, `font-sans`), Cormorant Garamond (numerals and the Haus 99 title, `font-serif`), Andasia (script headings, `font-script`), Perfecto Calligraphy (`font-perfecto`, optional).
- Colours: forest `#0b2017`, gold `#c1a36f`, gold light `#d4bd8a`, gold pale `#dccba3`, gold deep `#7d6235` (gold text on light backgrounds, for contrast), ivory `#fbfaf6`, sand `#f3efe6`.
- Layout: built to the 1440px Figma frame. Section content sits on a centred 1200px grid; the header and hero use `container-site` (a centred 1280px box). On wider screens everything stays at Figma size and centred, while backgrounds and photos run full width. Split 50/50 sections keep their content in 720px halves against the centre line.

## Licences

Andasia and Perfecto Calligraphy are personal-use versions. Buy commercial licences before launch. The personal-use Andasia draws every digit as a "personal use only" watermark, so never put numbers in a `font-script` heading. Inter and Cormorant Garamond are under the SIL Open Font License.
