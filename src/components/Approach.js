import Image from "next/image";
import approachImage from "../../public/images/approach.jpg";

export default function Approach() {
  return (
    <section id="approach" className="grid overflow-hidden lg:grid-cols-2">
      {/* Left: label and framed image on deep green */}
      <div data-approach-left className="bg-[linear-gradient(160deg,#1d4733_0%,#0f2a1d_55%,#0a1b12_100%)] text-white">
        {/* Content box: half of the 1440px Figma frame, kept against the centre line on wide screens. */}
        <div className="flex flex-col items-center px-6 pb-20 pt-14 lg:ml-auto lg:max-w-[720px] lg:pb-[152px] lg:pt-[63px]">
          <p className="eyebrow text-white/85">Our approach</p>
          <div className="relative mt-10 aspect-[440/536] w-full max-w-[440px] overflow-hidden lg:mt-[48px]">
            <Image
              src={approachImage}
              alt="Soft afternoon light and shadow across folded linen and an amber glass vessel"
              fill
              sizes="(min-width: 1024px) 440px, 90vw"
              placeholder="blur"
              className="object-cover"
            />
            <Image
              src="/logo/hausen-mark-white.svg"
              alt=""
              width={40}
              height={43}
              unoptimized
              className="absolute left-1/2 top-1/2 h-auto w-[40px] -translate-x-1/2 -translate-y-1/2"
            />
          </div>
        </div>
      </div>

      {/* Right: heading and copy on ivory */}
      <div data-approach-right className="bg-ivory text-forest">
        <div className="px-6 py-20 md:px-12 lg:max-w-[720px] lg:pb-20 lg:pr-12 lg:pt-[120px] xl:pl-[109px]">
          <h2 className="flex flex-col">
            <span className="eyebrow text-gold-deep">
              Boutique in scale
            </span>{" "}
            <span className="script-heading">
              Exceptional in Detail
            </span>
          </h2>

          <div className="mt-12 max-w-[480px] space-y-5 font-body text-[16px] leading-[27px] lg:mt-[85px]">
            <p className="text-stone-light">
              A residence reveals its true character in daily life: in the calm proportion of a room,
              the fluid transition between spaces and the simplicity of a layout built around
              effortless living.
            </p>
            <p className="text-stone-light">
              These fundamentals govern our architecture.
              <br />
              Through deliberate attention to privacy, adaptability and clean geometry, we craft homes
              where every square foot serves a clear purpose. Each amenity is selected for lasting
              relevance, offering residents considered spaces to exercise, decompress and spend time
              together.
            </p>
            <p className="text-stone-light">
              Operating at a boutique scale keeps us intimately involved in every project, maintaining
              personal accountability from the first blueprint to the final finish.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
