"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import logo from "../../public/images/hausen-logo.png";
import { markLoaderLeaving } from "@/lib/loader-signal";

/** Shortest time the loader stays up on a first visit, so its animation can finish. */
const MIN_DURATION = 1.2;
/** Longest wait for images and fonts: on a slow connection the page shows anyway. */
const MAX_WAIT = 3;
/** The full animation plays once per browser session; later page loads just fade it. */
const SEEN_KEY = "hausen-loader-seen";

/**
 * Page loader, as on the Meriden Gate site: the green cover with the Hausen logo
 * revealed left to right and a gold line filling beneath it. Once the page has loaded
 * it lifts away and the hero entrance plays (see HeroIntro).
 */
export default function Loader() {
  const rootRef = useRef(null);
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const html = document.documentElement;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    html.classList.add("is-loading");
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Private browsing or storage blocked: play the full animation.
    }
    const quick = reduce || seen;

    const ctx = gsap.context(() => {
      const bg = root.querySelector("[data-loader-bg]");
      const mark = root.querySelector("[data-loader-logo]");
      const bar = root.querySelector("[data-loader-bar]");
      const content = root.querySelector("[data-loader-content]");

      // 1. In: background settles, logo wipes in, the gold line fills.
      const intro = gsap.timeline({ defaults: { ease: "power3.inOut" } });
      if (!quick) {
        intro
          .fromTo(
            bg,
            { scale: 1.08 },
            { scale: 1, duration: 2.2, ease: "power2.out" },
            0,
          )
          .fromTo(
            mark,
            { clipPath: "inset(0% 100% 0% 0%)", autoAlpha: 0, y: 10 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
            },
            0.1,
          )
          .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0.15);
      }

      // 2. Out: once the page has loaded and the minimum time has passed.
      let left = false;
      const leave = () => {
        if (left) return;
        left = true;
        html.classList.remove("is-loading");
        // Open on the section the address asks for (e.g. /#contact), otherwise the hero.
        let target = null;
        try {
          const id = decodeURIComponent(window.location.hash.slice(1));
          if (id) target = document.getElementById(id);
        } catch {
          // A malformed hash: fall back to the top.
        }
        if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
        else window.scrollTo({ top: 0, behavior: "instant" });
        markLoaderLeaving();
        if (quick) {
          gsap.to(root, {
            autoAlpha: 0,
            duration: 0.3,
            onComplete: () => setDone(true),
          });
          return;
        }
        gsap
          .timeline({ onComplete: () => setDone(true) })
          .to(
            content,
            { autoAlpha: 0, y: -40, duration: 0.55, ease: "power2.in" },
            0,
          )
          .to(
            root,
            { yPercent: -100, duration: 0.95, ease: "power4.inOut" },
            0.1,
          );
      };

      const start = performance.now();
      const minimum = quick ? 0.3 : MIN_DURATION;
      let scheduled = false;
      const onLoad = () => {
        if (scheduled) return;
        scheduled = true;
        const waited = (performance.now() - start) / 1000;
        gsap.delayedCall(Math.max(0, minimum - waited), leave);
      };
      const cap = window.setTimeout(onLoad, MAX_WAIT * 1000);
      if (document.readyState === "complete") onLoad();
      else window.addEventListener("load", onLoad, { once: true });

      return () => {
        window.removeEventListener("load", onLoad);
        window.clearTimeout(cap);
      };
    }, root);

    return () => {
      ctx.revert();
      html.classList.remove("is-loading");
    };
  }, []);

  if (done) return null;

  return (
    <>
      {/* Without JavaScript there is nothing to wait for: skip the loader. */}
      <noscript>
        <style>{".loader{display:none!important}"}</style>
      </noscript>
      <div
        ref={rootRef}
        role="status"
        aria-label="Loading Hausen Developments"
        className="loader fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-forest"
      >
        <Image
          data-loader-bg
          src="/images/banner.jpg"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
        <div
          data-loader-content
          className="relative flex flex-col items-center"
        >
          <Image
            data-loader-logo
            src={logo}
            alt=""
            preload
            sizes="(min-width: 640px) 300px, 220px"
            className="h-auto w-[220px] sm:w-[300px]"
          />
          <span
            aria-hidden="true"
            className="mt-8 block h-px w-[160px] overflow-hidden bg-white/20 sm:w-[200px]"
          >
            <span
              data-loader-bar
              className="block h-full w-full origin-left bg-gold"
            />
          </span>
        </div>
      </div>
    </>
  );
}
