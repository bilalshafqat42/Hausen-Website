import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";

// Shared frame for the legal pages: a slim green bar with the logo, the page, then the footer.
export default function LegalLayout({ children }) {
  return (
    <>
      <header className="bg-[#063120] text-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-6 md:px-12 xl:px-0">
          <Link href="/" aria-label="Hausen Developments, home" className="inline-block">
            <Image src="/logo/hausen-white.svg" alt="" width={96} height={56} className="h-auto w-[84px]" />
          </Link>
          <Link
            href="/"
            className="font-body text-[11px] uppercase tracking-[0.235em] text-gold-pale transition-colors hover:text-white"
          >
            Back to home
          </Link>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 bg-ivory text-ink focus:outline-none">{children}</main>
      <Footer />
    </>
  );
}
