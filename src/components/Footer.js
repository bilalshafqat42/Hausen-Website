import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import logo from "../../public/images/hausen-logo.png";

const EXPLORE = [
  { label: "About", href: "/#about" },
  { label: "Our Approach", href: "/#approach" },
  { label: "Portfolio", href: "/#portfolio" },
  { label: "Haus 99", href: "/#haus-99" },
  { label: "Destination", href: "/#destination" },
];

const SOCIAL = [
  { label: "Instagram", href: "https://www.instagram.com/hausendevelopments" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/hausen-developments/" },
  { label: "YouTube", href: "https://www.youtube.com/@HausenDevelopments" },
];

// Placeholder pages until Legal supplies the final text (see src/app/(legal)).
const LEGAL = [
  { label: "Terms and Conditions", href: "/terms-and-conditions" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Cookie Policy", href: "/cookie-policy" },
];

const HEADING = "font-body text-[10px] uppercase leading-none tracking-[0.235em] text-gold-pale";
const LIST = "mt-[17px] space-y-[17px] font-body text-[14px] font-light leading-[20px]";
// Padding with matching negative margin enlarges the tap area to 37px without moving the text.
const LINK = "-my-[10px] inline-block py-[10px] transition-colors hover:text-gold-light";

// The year is cached for a day, so the page stays prerendered and still rolls over on 1 January.
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

function MaybeLink({ href, children, className = "" }) {
  if (!href) return <span className={className}>{children}</span>;
  const external = href.startsWith("http");
  if (!external) {
    return (
      <Link href={href} className={`${LINK} ${className}`}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      className={`${LINK} ${className}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="relative z-20 bg-[#063120] text-white">
      <div className="mx-auto max-w-[1200px] px-6 pb-10 pt-16 md:px-12 xl:px-0 xl:pb-[41px] xl:pt-[98px]">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto] lg:gap-x-16 xl:gap-x-[98px]">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" aria-label="Hausen Developments, home" className="inline-block">
              <Image src={logo} alt="" sizes="150px" className="h-auto w-[150px]" />
            </Link>
            <p className="mt-[19px] font-body text-[14px] font-light leading-[20px]">
              The benchmark in boutique living.
            </p>
          </div>

          <nav aria-label="Footer" className="xl:-mr-[2.5px] xl:pt-px">
            <h2 className={HEADING}>Explore</h2>
            <ul className={LIST}>
              {EXPLORE.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={LINK}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="xl:pt-px">
            <h2 className={HEADING}>Contact</h2>
            <address className={`${LIST} not-italic`}>
              <p>Office 604, Bay Square, Building 13</p>
              <p>Business Bay, Dubai, UAE</p>
              <p>
                <a href="tel:+97145646387" className={LINK}>
                  +971 4 564 6387
                </a>
              </p>
              <p>
                <a href="mailto:sales@refinedubai.com" className={LINK}>
                  sales@refinedubai.com
                </a>
              </p>
            </address>
          </div>

          <div className="xl:pt-px">
            <h2 className={HEADING}>Follow</h2>
            <ul className={LIST}>
              {SOCIAL.map((item) => (
                <li key={item.label}>
                  <MaybeLink href={item.href}>{item.label}</MaybeLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-white pt-[31px] font-body text-[14px] font-light leading-[20px] md:flex-row md:items-center md:justify-between xl:mt-[73px]">
          <p>
            © <CurrentYear /> Hausen Real Estate Developments LLC. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-[32.5px] gap-y-3">
            {LEGAL.map((item) => (
              <li key={item.label}>
                <MaybeLink href={item.href}>{item.label}</MaybeLink>
              </li>
            ))}
            <li>
              <a href="#" className={LINK}>
                Back to top
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
