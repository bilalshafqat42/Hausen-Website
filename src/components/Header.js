"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Our Approach", href: "#approach" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Haus 99", href: "#haus-99" },
  { label: "Destination", href: "#destination" },
  { label: "Contact", href: "#contact" },
];

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Header() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const burgerRef = useRef(null);
  const closeRef = useRef(null);
  const timeline = useRef(null);
  const pendingHref = useRef("");
  const [scrolled, setScrolled] = useState(false);

  // The bar stays at the top and gains its background once scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile menu, as on the Oceara site: the panel wipes across from the left, then the
  // close button, logo and links settle in one after another.
  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const ctx = gsap.context(() => {
      const quick = reduceMotion();
      gsap.set(menu, { clipPath: "inset(0% 100% 0% 0%)", visibility: "hidden" });
      timeline.current = gsap
        .timeline({
          paused: true,
          defaults: { ease: quick ? "none" : "power4.inOut" },
          onStart: () => gsap.set(menu, { visibility: "visible" }),
          onComplete: () => closeRef.current?.focus({ preventScroll: true }),
          onReverseComplete: () => {
            gsap.set(menu, { visibility: "hidden" });
            document.documentElement.style.overflow = "";
            setOpen(false);
            const href = pendingHref.current;
            pendingHref.current = "";
            requestAnimationFrame(() => {
              if (href) {
                document.querySelector(href)?.scrollIntoView({ behavior: quick ? "auto" : "smooth" });
                history.replaceState(null, "", href);
              } else {
                burgerRef.current?.focus({ preventScroll: true });
              }
            });
          },
        })
        .to(menu, { clipPath: "inset(0% 0% 0% 0%)", duration: quick ? 0.01 : 1.1 })
        .from(
          "[data-menu-close]",
          { autoAlpha: 0, rotate: quick ? 0 : -45, duration: quick ? 0.01 : 0.6, ease: "power3.out" },
          quick ? 0 : 0.45,
        )
        .from(
          "[data-menu-logo]",
          { autoAlpha: 0, y: quick ? 0 : -16, duration: quick ? 0.01 : 0.7, ease: "power3.out" },
          quick ? 0 : 0.45,
        )
        .from(
          "[data-menu-item]",
          {
            autoAlpha: 0,
            x: quick ? 0 : -32,
            duration: quick ? 0.01 : 0.7,
            stagger: quick ? 0 : 0.07,
            ease: "power3.out",
          },
          quick ? 0 : 0.5,
        )
        .from(
          "[data-menu-foot]",
          { autoAlpha: 0, y: quick ? 0 : 16, duration: quick ? 0.01 : 0.7, ease: "power3.out" },
          quick ? 0 : 0.85,
        );
    }, menu);
    return () => ctx.revert();
  }, []);

  const openMenu = () => {
    document.documentElement.style.overflow = "hidden";
    setOpen(true);
    timeline.current?.timeScale(1).play();
  };

  // href: a section to go to once the menu has closed.
  const closeMenu = useCallback((href = "") => {
    pendingHref.current = href;
    timeline.current?.timeScale(1.6).reverse(); // closing is a little quicker
  }, []);

  // Escape closes; Tab stays inside the open menu.
  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.key !== "Tab") return;
      const items = menu.querySelectorAll("a[href], button");
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeMenu]);

  // The menu is for small screens only: if the window grows past that, put it away.
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (!wide.matches) return;
      timeline.current?.pause(0);
      gsap.set(menuRef.current, { visibility: "hidden" });
      document.documentElement.style.overflow = "";
      setOpen(false);
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-transparent">
      {/* On every screen size: once the page scrolls, the bar turns translucent green.
          The colour sits on its own layer: a blur on the header itself would trap the
          full-screen menu below inside the bar. */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-forest/85 backdrop-blur-md transition-opacity duration-500 ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        className={`container-site relative flex items-center justify-between transition-[padding] duration-500 ${
          scrolled ? "py-3 lg:py-4" : "py-8 lg:py-[32px]"
        }`}
      >
        {/* Desktop: links on the left at the top of the page; once scrolled they move to
            the right, next to Register Interest, and the logo takes the left. */}
        <nav aria-label="Main" className={`hidden lg:block ${scrolled ? "order-2 ml-auto mr-10" : ""}`}>
          <ul className={`flex items-center ${scrolled ? "gap-6 xl:gap-[52px]" : "gap-[52px]"}`}>
            {NAV_LINKS.map((link) => (
              <li key={link.href} data-intro="header">
                <Link
                  href={link.href}
                  className="text-[10.5px] uppercase tracking-[0.22em] text-white transition-colors hover:text-gold-light"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Logo on the left once scrolled; at the top the hero shows the big one. */}
        <a
          href="#"
          aria-label="Hausen Developments, back to top"
          aria-hidden={!scrolled}
          tabIndex={scrolled ? 0 : -1}
          className={`order-1 transition-opacity duration-500 ${
            scrolled ? "opacity-100" : "pointer-events-none opacity-0 lg:hidden"
          }`}
        >
          <Image src="/logo/hausen-white.svg" alt="" width={96} height={56} className="h-auto w-[64px] lg:w-[72px]" />
        </a>

        {/* Mobile menu button, on the right */}
        <button
          ref={burgerRef}
          type="button"
          onClick={openMenu}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label="Open menu"
          data-intro="header"
          className="order-3 flex h-11 w-11 flex-col items-end justify-center gap-[6px] lg:hidden"
        >
          <span className="block h-px w-6 bg-white" />
          <span className="block h-px w-6 bg-white" />
        </button>

        <a
          href="#register"
          data-enquiry="register"
          data-intro="header"
          className="order-3 hidden h-[41px] items-center justify-center border border-white px-[24px] text-[10px] uppercase tracking-[0.2em] text-white transition-colors hover:border-gold hover:bg-gold lg:flex"
        >
          Register Interest
        </a>
      </div>

      {/* Mobile menu: full screen, opened by the button above */}
      <div
        ref={menuRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        className="invisible fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-forest text-white lg:hidden"
      >
        <Image src="/images/banner.jpg" alt="" fill sizes="100vw" className="object-cover opacity-70" />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-black/10 to-black/55" />

        <div className="container-site relative flex items-center justify-center py-8">
          <button
            ref={closeRef}
            type="button"
            onClick={() => closeMenu()}
            aria-label="Close menu"
            data-menu-close
            className="absolute left-6 grid size-11 place-items-center md:left-12"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="0.9">
              <path d="M3 3l18 18M21 3L3 21" />
            </svg>
          </button>
          <Image
            data-menu-logo
            src="/logo/hausen-white.svg"
            alt="Hausen Developments"
            width={96}
            height={56}
            className="h-auto w-[84px]"
          />
        </div>

        <nav aria-label="Mobile" className="container-site relative flex flex-1 flex-col justify-center py-10">
          <ul className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href} data-menu-item>
                <a
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    closeMenu(link.href);
                  }}
                  className="group relative inline-block font-serif text-[clamp(42px,12vw,64px)] leading-[1.1] text-white/60 transition-[color,transform] duration-300 hover:translate-x-2 hover:text-white focus-visible:translate-x-2 focus-visible:text-white"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-6 top-1/2 h-px w-4 origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  />
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div data-menu-foot className="container-site relative flex flex-col gap-5 pb-10">
          <a
            href="#register"
            data-enquiry="register"
            onClick={() => closeMenu()}
            className="flex h-[41px] items-center justify-center bg-gold text-[10px] uppercase tracking-[0.2em] text-forest transition-colors hover:bg-gold-light"
          >
            Register Interest
          </a>
          <p className="flex flex-wrap justify-between gap-3 font-body text-[13px] font-light text-white/75">
            <a href="tel:+97145646387" className="transition-colors hover:text-gold-light">
              +971 4 564 6387
            </a>
            <a href="mailto:sales@refinedubai.com" className="transition-colors hover:text-gold-light">
              sales@refinedubai.com
            </a>
          </p>
        </div>
      </div>
    </header>
  );
}
