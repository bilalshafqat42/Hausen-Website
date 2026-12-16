import Image from "next/image";
import northView from "../../public/portfolio/proj_northview.jpg";
import bectro from "../../public/portfolio/proj_bectro.jpg";
import chavchavadze from "../../public/portfolio/proj_chavchavadze.jpg";
import erekle from "../../public/portfolio/proj_erekle.jpg";

const PROJECTS = [
  {
    name: "North View Residence",
    location: "Bucharest, Romania",
    details: [["138 residences", "11,406 sqm"], ["Completion 2027"]],
    image: northView,
    alt: "Modern residential apartment building with balconies at dusk",
  },
  {
    name: "Bectro Center",
    location: "Bucharest, Romania",
    details: [["Commercial office building"], ["3,468 sqm", "Completed"]],
    image: bectro,
    alt: "White modern office building with a curved glass atrium",
  },
  {
    name: "Chavchavadze Ave. No. 6",
    location: "Tbilisi, Georgia",
    details: [["Commercial building"], ["1,140 sqm", "Completed"]],
    image: chavchavadze,
    alt: "Contemporary commercial building with a framed glass facade",
  },
  {
    name: "Erekle II Street",
    location: "Tbilisi, Georgia",
    details: [["Commercial property"], ["1,459 sqm", "Completed"]],
    image: erekle,
    alt: "Restored historic building with arched yellow balconies",
  },
];

export default function Portfolio() {
  return (
    <section id="portfolio" className="bg-ivory text-forest">
      <div className="mx-auto max-w-[1200px] px-6 py-24 md:px-12 xl:px-0 xl:pb-[160px] xl:pt-[117px]">
        <div className="grid gap-8 lg:grid-cols-2 xl:grid-cols-[616px_1fr] xl:gap-0">
          <h2 className="flex flex-col">
            <span className="eyebrow text-gold-deep">A proven</span>{" "}
            <span className="script-heading">
              Global Footprint
            </span>
          </h2>
          <p className="max-w-[440px] font-body text-[15px] font-light leading-[27px] text-stone lg:mt-11 xl:mt-[42px] xl:text-[16px]">
            Our international portfolio reflects our commitment{" "}
            <br className="hidden xl:inline" />
            to architectural and commercial clarity across residential{" "}
            <br className="hidden xl:inline" />
            and commercial sectors.
          </p>
        </div>

        <ul className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6 xl:mt-[71px] xl:gap-8">
          {PROJECTS.map((project) => (
            <li key={project.name} data-portfolio-card>
              <article className="flex h-full flex-col">
                <div className="relative aspect-[276/330] w-full overflow-hidden">
                  <Image
                    data-portfolio-image
                    src={project.image}
                    alt={project.alt}
                    fill
                    sizes="(min-width: 1280px) 276px, (min-width: 1024px) 22vw, (min-width: 640px) 50vw, 100vw"
                    placeholder="blur"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col items-center bg-linear-to-b from-umber-light to-umber-dark px-4 pb-7 pt-[32px] text-center text-white xl:h-[168px] xl:flex-none">
                  <h3 className="font-body text-[18px] font-light leading-tight">{project.name}</h3>
                  <p className="mt-[7px] font-body text-[9px] uppercase tracking-[0.3em] text-gold-pale">
                    {project.location}
                  </p>
                  <span aria-hidden="true" className="mt-[23px] block h-px w-[30px] bg-gold/60" />
                  <div className="-mt-[2px] space-y-px font-body text-[13px] leading-[22px] text-white/85">
                    {project.details.map((line) => (
                      <p key={line.join()}>
                        {line.map((part, i) => (
                          <span key={part}>
                            {i > 0 && (
                              <span className="mx-[6px] text-white/50" aria-hidden="true">
                                ·
                              </span>
                            )}
                            {part}
                          </span>
                        ))}
                      </p>
                    ))}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
