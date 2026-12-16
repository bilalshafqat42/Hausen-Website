import Image from "next/image";
import Link from "next/link";
import logo from "../../public/images/hausen-logo.png";

const FACTS = ["Est. 2015", "7 Private Enterprises"];
const LOCATIONS = ["Romania", "Georgia", "UAE"];

export default function Hero() {
  return (
    <section data-hero className="relative flex min-h-svh flex-col overflow-hidden bg-forest text-white">
      {/* Background (in its own box: the section itself becomes sticky on scroll). */}
      <div className="absolute inset-0">
        <Image
          data-intro="bg"
          src="/images/banner.jpg"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
      </div>

      {/* Darkens as the next section slides over the hero. */}
      <div data-hero-shade aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-black opacity-0" />

      {/* Main content */}
      <div data-hero-content className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-12 pt-32 text-center lg:pb-[32px] lg:pt-[158px]">
        <Image
          data-intro="logo"
          src={logo}
          alt="Hausen Developments"
          preload
          sizes="(min-width: 640px) 374px, 230px"
          className="h-auto w-[230px] object-contain sm:h-[219px] sm:w-[374px]"
        />

        <h1 className="mt-20 flex flex-col items-center lg:mt-[108px]">
          <span data-intro="eyebrow" className="eyebrow text-gold-pale">
            The Benchmark In
          </span>
          {" "}
          <span data-intro="script" className="mt-6 whitespace-nowrap font-script text-[44px] font-normal leading-[1.2] min-[375px]:text-[48px] sm:text-[56px] lg:text-[80px]">
            Boutique Living
          </span>
        </h1>
        <p data-intro="tagline" className="mt-[22px] max-w-[560px] text-[10.5px] uppercase leading-relaxed tracking-[0.2em] text-white lg:max-w-none">
          Design-led homes built with integrity, discipline and a promise to deliver more than
          expected.
        </p>

        <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row lg:mt-[54px]">
          <Link
            data-intro="cta"
            href="#haus-99"
            className="flex h-[41px] w-[166px] items-center justify-center bg-gold text-[10px] uppercase tracking-[0.2em] text-forest transition-colors hover:bg-gold-light"
          >
            Discover Haus 99
          </Link>
          <Link
            data-intro="cta"
            href="#about"
            className="flex h-[43px] w-[120px] items-center justify-center border border-white text-[10px] uppercase tracking-[0.2em] text-white transition-colors hover:border-gold hover:text-gold-light"
          >
            Our Story
          </Link>
        </div>
      </div>

      {/* Bottom bar */}
      <div data-intro="bar" className="relative z-10 border-t border-white">
        <div data-hero-content className="container-site flex flex-col gap-4 py-7 text-[11px] uppercase tracking-[0.2em] text-white lg:flex-row lg:items-center lg:justify-between lg:pb-[39px] lg:pt-[26px]">
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-3 md:gap-x-14">
            {FACTS.map((fact) => (
              <li key={fact} data-intro="bar-item">
                {fact}
              </li>
            ))}
            <li data-intro="bar-item">
              {LOCATIONS.map((loc, i) => (
                <span key={loc}>
                  {i > 0 && <span className="mx-3 text-white/60" aria-hidden="true">·</span>}
                  {loc}
                </span>
              ))}
            </li>
          </ul>
          <a href="#about" data-intro="bar-item" className="hidden text-gold-pale transition-colors hover:text-white lg:block">
            Scroll to Explore
          </a>
        </div>
      </div>
    </section>
  );
}
