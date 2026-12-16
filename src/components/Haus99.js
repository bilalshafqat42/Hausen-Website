import Image from "next/image";
import haus99Image from "../../public/images/haus99.jpg";

const UNIT_TYPES = [
  "Studios",
  "1 and 2 bedroom apartments",
  "3 and 4 bedroom duplexes",
  "Townhouses",
];

const STATS = [
  { value: "99", label: "Private residences" },
  { value: "02", label: "Amenity levels" },
  { value: "JVT", label: "Dubai, UAE" },
];

export default function Haus99() {
  return (
    <section
      id="haus-99"
      aria-labelledby="haus-99-heading"
      className="relative grid overflow-hidden bg-forest text-white lg:grid-cols-[calc(50%-20px)_1fr]"
    >
      {/* Left: building render */}
      <div data-haus-image className="relative aspect-[700/1011] max-h-[80vh] w-full lg:aspect-auto lg:max-h-none">
        <Image
          src={haus99Image}
          alt="Haus 99, a six-storey residential building with curved glass balconies, at dusk"
          fill
          sizes="(min-width: 1024px) 49vw, 100vw"
          placeholder="blur"
          className="object-cover"
        />
      </div>

      {/* Right: copy, unit types, key figures and calls to action */}
      <div data-haus-text className="relative overflow-hidden">
        <Image src="/images/banner.jpg" alt="" fill sizes="52vw" className="object-cover" />
        {/* Darkens the texture towards the right edge, as in the design. */}
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-black/15 to-black/30" />

        <div className="relative px-6 py-20 md:px-12 lg:px-[64px] xl:min-h-[1011px] xl:pb-[160px] xl:pl-[110px] xl:pr-[110px] xl:pt-[122px]">
          <p className="eyebrow text-gold-pale">
            Introducing
            <span aria-hidden="true" className="ml-[11px] mr-[10px]">·</span>
            <span className="sr-only">, </span>
            Jumeirah Village Triangle
          </p>

          <h2
            id="haus-99-heading"
            className="mt-[26px] whitespace-nowrap font-serif text-[64px] font-normal uppercase leading-none text-gold sm:text-[80px] xl:text-[92px]"
          >
            Haus <span className="ml-[5px]">99</span>
          </h2>

          <div className="mt-[20px] max-w-[520px] space-y-[24px] font-body text-[15.4px] font-light leading-[27px]">
            <p>
              Haus 99 is the flagship expression of Hausen’s design philosophy:{" "}
              <br className="hidden xl:inline" />
              a private collection of 99 residences crafted to bring architectural{" "}
              <br className="hidden xl:inline" />
              discipline and quiet refinement to Jumeirah Village Triangle.
            </p>
            <p>
              Sweeping glass facades, generous natural light and an intimate architectural
              character bridge interior spaces with the surrounding green landscape. Across two
              dedicated levels, a curated suite of amenities completes an environment built for
              effortless daily living.
            </p>
          </div>

          <ul aria-label="Residence types" className="mt-[32px] flex max-w-[400px] flex-wrap gap-[10px]">
            {UNIT_TYPES.map((type) => (
              <li
                key={type}
                className="flex h-[36px] items-center rounded-full border border-gold pl-[16px] pr-[15px] font-body text-[10px] uppercase leading-none tracking-[0.18em] text-gold-light"
              >
                {type}
              </li>
            ))}
          </ul>

          <dl className="mt-[48px] grid max-w-[520px] grid-cols-3 gap-x-4 sm:gap-x-8">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse justify-end border-t border-gold pt-[24px]">
                <dt className="mt-[13px] font-body text-[13px] font-light leading-[1.3] sm:text-[14px] xl:leading-none">
                  {stat.label}
                </dt>
                <dd className="font-serif text-[36px] leading-none">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-[77px] flex flex-wrap gap-4">
            <a
              href="#register"
              data-enquiry="register"
              className="flex h-[41px] w-[200px] items-center justify-center bg-gold font-body text-[10px] font-medium uppercase tracking-[0.18em] text-forest transition-colors hover:bg-gold-light"
            >
              Register your interest
            </a>
            <a
              href="#register"
              data-enquiry="brochure"
              className="flex h-[41px] w-[175px] items-center justify-center border border-gold font-body text-[10px] uppercase tracking-[0.18em] text-gold-light transition-colors hover:bg-gold hover:text-forest"
            >
              Download brochure
            </a>
          </div>
        </div>
      </div>
      {/* Darkens as the Destination slides over (see HeroIntro). */}
      <div aria-hidden="true" data-haus-shade className="pointer-events-none absolute inset-0 z-10 bg-black opacity-0" />
    </section>
  );
}
