import Image from "next/image";
import Link from "next/link";
import aboutImage from "../../public/images/about/about.jpg";

export default function About() {
  return (
    <section id="about" className="bg-ivory text-forest">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-6 py-24 md:px-12 lg:grid-cols-2 lg:gap-16 lg:py-[160px] xl:grid-cols-[560px_1fr] xl:gap-[120px] xl:px-0">
        <div className="relative aspect-[560/640] w-full overflow-hidden">
          <Image
            src={aboutImage}
            alt="A woman in a red dress standing in a sunlit, arched stone corridor"
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            placeholder="blur"
            data-about-image
            className="object-cover"
          />
        </div>

        <div data-about-text className="flex max-w-[460px] flex-col">
          <h2 className="flex flex-col">
            <span className="eyebrow text-gold-deep">
              Homes with a clearer
            </span>
            {" "}
            <span className="script-heading">
              Point of View
            </span>
          </h2>

          <div className="mt-10 max-w-[465px] space-y-5 font-body text-[16px] font-light leading-[27px] text-stone xl:mt-[135px]">
            <p>
              Hausen is a Dubai-based boutique developer creating spaces of quiet distinction and
              enduring purpose. We view a home not as a commodity, but as an intuitive sanctuary,
              defined by intelligent architecture, fluid spatial planning, and an uncompromising
              eye for detail.
            </p>
            <p>
              Behind our independent vision lies the strength of a global network. Supported by
              seven established private enterprises spanning Romania, Georgia and the UAE, we blend
              international business rigour with a deeply personal, artisanal approach to
              residential development.
            </p>
          </div>

          <Link
            href="#approach"
            className="mt-12 self-start border-b border-gold/50 pb-2 text-[10px] uppercase tracking-[0.22em] text-forest transition-colors hover:border-forest xl:mt-auto"
          >
            Discover Our Story
          </Link>
        </div>
      </div>
    </section>
  );
}
