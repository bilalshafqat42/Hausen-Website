import Image from "next/image";
import stairsImage from "../../public/images/stairs.jpg";

const PRINCIPLES = [
  {
    title: "Designed for living",
    text: "We shape environments around real human routines, elevating lifestyle through intuitive design.",
  },
  {
    title: "Spatial intelligence",
    text: "We prioritise intuitive layouts, generous proportions and clean lines.",
  },
  {
    title: "Wellbeing built in",
    text: "Wellness is not an afterthought. It is integrated into the architecture through spaces to move, unwind and reset.",
  },
  {
    title: "Material integrity",
    text: "We select materials for how they age, how they feel and the sensory depth they bring to everyday spaces.",
  },
  {
    title: "Absolute accountability",
    text: "We communicate clearly, honour our commitments and remain personally invested in the final result.",
  },
];

export default function Principles() {
  return (
    <section
      id="principles"
      aria-labelledby="principles-heading"
      className="relative overflow-hidden bg-umber-dark text-white"
    >
      <Image
        src={stairsImage}
        alt=""
        fill
        sizes="100vw"
        placeholder="blur"
        className="object-cover"
      />
      {/* Below desktop the text covers more of the photo, so darken it for legibility. */}
      <div aria-hidden="true" className="absolute inset-0 bg-black/55 xl:hidden" />

      <div className="relative mx-auto max-w-[1200px] px-6 py-24 md:px-12 xl:min-h-[900px] xl:px-0 xl:pb-[130px] xl:pt-[117px]">
        <h2 id="principles-heading" className="flex flex-col">
          <span className="eyebrow text-gold-pale">
            Our development
          </span>{" "}
          <span className="script-heading">
            Principles
          </span>
        </h2>

        <ol className="mt-16 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:mt-[335px] xl:grid-cols-5">
          {PRINCIPLES.map((principle, index) => (
            <li key={principle.title} data-principle>
              <span
                aria-hidden="true"
                className="block border-b border-gold pb-[21px] font-serif text-[37px] leading-none text-gold"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-[21px] font-body text-[10px] font-medium uppercase leading-none tracking-[0.18em]">
                {principle.title}
              </h3>
              <p className="mt-[20px] font-body text-[14px] font-light leading-[23px]">
                {principle.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
