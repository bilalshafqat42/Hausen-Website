import Image from "next/image";
import foundationImage from "../../public/images/foundation.jpg";

const SECTORS = [
  "Logistics",
  "Real estate",
  "Construction",
  "Quartz and marble",
  "Engineering",
  "Petrochemical trading",
];

export default function Experience() {
  return (
    <section id="experience" className="relative overflow-hidden bg-forest text-white">
      <Image
        src="/images/banner.jpg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
      />

      <div className="relative mx-auto grid max-w-[1200px] gap-16 px-6 py-24 md:px-12 lg:grid-cols-2 xl:grid-cols-[1fr_520px] xl:gap-0 xl:px-0 xl:pb-[162px] xl:pt-[70px]">
        {/* Left: heading, copy and sectors */}
        <div className="xl:pt-[63px]">
          <h2 data-exp-fade className="flex flex-col">
            <span className="eyebrow text-gold-pale">
              Rooted in
            </span>{" "}
            <span className="script-heading">
              Experience
            </span>
          </h2>

          <div data-exp-fade className="mt-8 max-w-[580px] space-y-5 font-body text-[16px] font-[350] leading-[27px] xl:mt-[35px]">
            <p>
              Established in 2015, our network comprises seven private companies{" "}
              <br className="hidden xl:inline" />
              operating across three countries: Romania, Georgia and the UAE.
            </p>
            <p>
              Spanning logistics, real estate, construction, quartz and marble fabrication,{" "}
              <br className="hidden xl:inline" />
              engineering and petrochemical trading, our collective background brings{" "}
              <br className="hidden xl:inline" />
              end-to-end insight across the development cycle, rooting our work{" "}
              <br className="hidden xl:inline" />
              in a rigorous understanding of materials, structure and execution.
            </p>
          </div>

          <ul data-exp-list className="mt-12 grid max-w-[559px] grid-cols-1 gap-x-6 sm:grid-cols-2 xl:mt-[82px]">
            {SECTORS.map((sector) => (
              <li
                key={sector}
                className="flex items-center gap-[15px] border-b border-gold/50 pb-[17px] pt-[18px] text-[10px] uppercase leading-none tracking-[0.25em] first:pt-0 sm:[&:nth-child(2)]:pt-0"
              >
                <span aria-hidden="true" className="ml-[3px] block size-[5px] shrink-0 rotate-45 bg-gold" />
                {sector}
              </li>
            ))}
          </ul>
        </div>

        {/* Right: label and image */}
        <div className="flex flex-col items-center">
          <p data-exp-fade className="eyebrow text-gold-pale/90">
            Our foundation
          </p>
          <div data-exp-curtain className="relative mt-8 aspect-[520/541] w-full overflow-hidden xl:mt-[65px]">
            <Image
              data-exp-image
              src={foundationImage}
              alt="Afternoon sunlight casting long shadows between tall timber columns"
              fill
              sizes="(min-width: 1280px) 520px, (min-width: 1024px) 45vw, 100vw"
              placeholder="blur"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
