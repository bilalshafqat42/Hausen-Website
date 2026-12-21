import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Page not found | Hausen Developments",
};

// Branded 404, in the same frame as the legal pages, with a way back to the homepage.
export default function NotFound() {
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
      <main id="main" tabIndex={-1} className="flex flex-1 items-center bg-ivory text-ink focus:outline-none">
        <div className="mx-auto w-full max-w-[820px] px-6 py-24 text-center md:px-12 xl:px-0 xl:py-[140px]">
          <p className="eyebrow text-gold-deep">Error 404</p>
          <h1 className="script-heading text-forest">Page not found</h1>
          <p className="mx-auto mt-6 max-w-[460px] font-body text-[16px] font-light leading-[27px] text-[#5b544a]">
            The page you are looking for may have moved or no longer exists.
          </p>
          <Link
            href="/"
            className="mt-10 inline-flex h-[41px] w-[166px] items-center justify-center bg-gold text-[10px] uppercase tracking-[0.2em] text-forest transition-colors btn-shine hover:bg-gold-light"
          >
            Back to home
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
