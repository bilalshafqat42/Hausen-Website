// Layout for a legal page. The text is placeholder until Legal supplies the final wording.
const PLACEHOLDER =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.";

export default function LegalPage({ title, sections }) {
  return (
    <article className="mx-auto max-w-[820px] px-6 pb-24 pt-16 md:px-12 xl:px-0 xl:pb-[140px] xl:pt-[100px]">
      <p className="eyebrow text-gold-deep">Legal</p>
      <h1 className="script-heading text-forest">{title}</h1>

      <p className="mt-8 border border-dashed border-gold px-5 py-4 font-body text-[14px] font-light leading-[23px] text-stone">
        Placeholder text. The final {title.toLowerCase()} will be published here once it has been
        approved.
      </p>

      <div className="mt-12 space-y-10 font-body text-[16px] font-light leading-[27px] text-[#5b544a]">
        {sections.map((heading, index) => (
          <section key={heading}>
            <h2 className="font-body text-[18px] font-normal text-forest">
              {index + 1}. {heading}
            </h2>
            <p className="mt-3">{PLACEHOLDER}</p>
            <p className="mt-3">{PLACEHOLDER}</p>
          </section>
        ))}
      </div>

      <p className="mt-14 font-body text-[14px] font-light text-stone">Last updated: [Date]</p>
    </article>
  );
}

// Inherits the site-wide noindex rules from the root layout.
export function legalMetadata(title, path) {
  return {
    title: `${title} | Hausen Developments`,
    alternates: { canonical: path },
  };
}
