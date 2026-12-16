import Image from "next/image";
import visionImage from "../../public/images/vision.jpg";
import missionImage from "../../public/images/mission.jpg";

const PANELS = [
  {
    id: "vision",
    title: "Vision",
    image: visionImage,
    alt: "Close-up of clasped hands and a softly blurred linen garment",
    panel: "bg-sand text-ink",
    label: "text-gold-deep",
    script: "text-forest",
    body: "text-stone",
    paragraphs: [
      [
        "To create homes of lasting architectural integrity,",
        "where thoughtful design enhances daily life",
        "and instils an immediate sense of belonging.",
      ],
    ],
  },
  {
    id: "mission",
    title: "Mission",
    image: missionImage,
    alt: "Round wooden table with a chess set and curved upholstered chairs in a dark room",
    panel:
      "bg-[linear-gradient(130deg,#76401f_0%,#4c2713_50%,#1f0e05_100%)] text-white",
    label: "text-gold-pale",
    script: "text-white",
    body: "text-white/90",
    paragraphs: [
      [
        "To craft boutique residences through intelligent spatial",
        "planning, tactile material honesty and amenities that",
        "support modern wellbeing.",
      ],
      [
        "We build long-term relationships through transparent",
        "communication and personal accountability at every",
        "stage of the ownership journey.",
      ],
    ],
  },
];

export default function VisionMission() {
  return (
    <section data-vm aria-label="Our vision and mission" className="relative grid lg:grid-cols-2">
      {/* Darkens as the Experience section slides over it. */}
      <div data-vm-shade aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-black opacity-0" />
      {PANELS.map((p) => (
        <div key={p.id} id={p.id} className={p.panel}>
          {/* Content box: half of the 1440px Figma frame, kept against the centre line on wide screens. */}
          <div
            className={`px-6 py-20 md:px-12 lg:max-w-[720px] lg:pb-[120px] xl:px-[140px] xl:pb-[144px] xl:pt-[139px] ${p.id === "vision" ? "lg:ml-auto" : ""}`}
          >
            {/* Full width of the text box on phones and tablets; 300px from desktop, as in Figma. */}
            <div className="relative aspect-[300/340] w-full overflow-hidden lg:max-w-[300px]">
              <Image
                src={p.image}
                alt={p.alt}
                fill
                sizes="(min-width: 1024px) 300px, 100vw"
                quality={90}
                placeholder="blur"
                data-vm-image
                className="object-cover"
              />
            </div>

            <h2 className="mt-8 flex items-center gap-[14px] xl:mt-[37px]">
              <span className={`relative -top-[6px] eyebrow ${p.label}`}>Our</span>{" "}
              <span className={`font-script text-[44px] font-normal leading-[1.2] xl:text-[41px] ${p.script}`}>
                {p.title}
              </span>
            </h2>

            <div
              className={`mt-6 max-w-[420px] space-y-[27px] font-body text-[16px] font-[350] leading-[27px] xl:mt-[25px] ${p.body}`}
            >
              {p.paragraphs.map((lines) => (
                <p key={lines[0]}>
                  {lines.map((line, i) => (
                    <span key={line}>
                      {i > 0 && (
                        <>
                          <br className="hidden xl:inline" />{" "}
                        </>
                      )}
                      {line}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
