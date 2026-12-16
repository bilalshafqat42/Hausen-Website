import Image from "next/image";
import archImage from "../../public/images/jvt_arch.jpg";

const HIGHLIGHTS = [
  "More than 30 parks and expansive green corridors",
  "Positioned between Al Khail Road and Sheikh Mohammed Bin Zayed Road",
  "Effortless access to Dubai Marina, Palm Jumeirah and Downtown Dubai",
];

export default function Destination() {
  return (
    <section id="destination" aria-labelledby="destination-heading" className="relative z-10 overflow-hidden bg-ivory text-ink shadow-[0_30px_60px_rgba(0,0,0,0.35)]">
      <div className="mx-auto grid max-w-[1440px] gap-14 px-6 py-20 md:px-12 lg:grid-cols-[1fr_minmax(0,440px)] lg:gap-12 lg:px-20 xl:grid-cols-[minmax(0,580px)_minmax(0,540px)] xl:justify-between xl:pb-[160px] xl:pl-[120px] xl:pr-[100px] xl:pt-[120px]">
        {/* Left: heading, copy and highlights */}
        <div data-dest-text>
          <p className="eyebrow text-gold-deep xl:mt-[6px]">
            The destination
            <span aria-hidden="true" className="ml-[11px] mr-[10px]">·</span>
            <span className="sr-only">, </span>
            Jumeirah Village Triangle
          </p>

          <h2
            id="destination-heading"
            className="script-heading text-forest xl:whitespace-nowrap"
          >
            A Global Benchmark <br />
            <span className="ml-[0.6em]">for Modern Living</span>
          </h2>

          <div className="mt-8 max-w-[560px] space-y-[20px] font-body text-[16px] font-light leading-[27px] text-[#5b544a] xl:mt-[34px]">
            <p>
              Dubai stands as a global centre of world-class infrastructure and forward-thinking
              urban planning. JVT is one of its most intelligently master-planned residential
              districts: an established, low-density community with a serene neighbourhood
              atmosphere.
            </p>
            <p>
              For Haus 99, JVT delivers the ideal balance: a mature, green environment engineered
              for enduring value and daily privacy.
            </p>
          </div>

          <ul className="mt-12 font-body text-[16px] font-light leading-[22px] xl:mt-[48px]">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex gap-[18px] border-b border-gold pb-[16px] pt-[17px] first:pt-0"
              >
                <span
                  aria-hidden="true"
                  className="ml-[1px] mt-[8px] block size-[5.7px] shrink-0 rotate-45 bg-gold"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Right: image */}
        <div className="relative aspect-[540/576] w-full self-start overflow-hidden">
          <Image
            src={archImage}
            alt="Dubai skyline at sunset framed by a sculptural arch on a waterfront promenade"
            fill
            sizes="(min-width: 1280px) 540px, (min-width: 1024px) 40vw, 100vw"
            placeholder="blur"
            data-dest-image
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
