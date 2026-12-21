"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import EnquiryForm from "@/components/EnquiryForm";

const COPY = {
  register: { eyebrow: "Register your interest", title: "Speak with our Property Advisors" },
  brochure: { eyebrow: "Download brochure", title: "Receive our Brochure" },
};

/**
 * Enquiry pop-up. Opens from any link or button with a `data-enquiry` attribute
 * ("register" or "brochure"). Those links point at #register, so without JavaScript
 * they still scroll to the form in the Contact section.
 */
export default function EnquiryModal({ brochure = false }) {
  const dialogRef = useRef(null);
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const closingRef = useRef(false);
  const [intent, setIntent] = useState("register");
  const [session, setSession] = useState(0);
  const [open, setOpen] = useState(false);

  // Intercept clicks on enquiry triggers anywhere on the page.
  useEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const trigger = event.target.closest?.("[data-enquiry]");
      if (!trigger) return;
      event.preventDefault();
      setIntent(trigger.dataset.enquiry === "brochure" ? "brochure" : "register");
      setSession((n) => n + 1); // fresh form each time
      setOpen(true);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Open and animate in before the browser paints, so there is no flash.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog || dialog.open) return;

    closingRef.current = false;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (reduce) {
        tl.fromTo([overlayRef.current, panelRef.current], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
        return;
      }
      tl.fromTo(overlayRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 })
        .fromTo(
          panelRef.current,
          { autoAlpha: 0, y: 56, scale: 0.97 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.8 },
          "-=0.25",
        )
        .fromTo(
          panelRef.current.querySelectorAll(".js-anim, .js-field"),
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.05 },
          "-=0.5",
        );
    }, dialog);

    return () => ctx.revert();
  }, [open, session]);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open || closingRef.current) return;
    closingRef.current = true;

    const finish = () => {
      dialog.close();
      document.documentElement.style.overflow = "";
      setOpen(false);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    gsap
      .timeline({ onComplete: finish })
      .to(panelRef.current, { autoAlpha: 0, y: 28, scale: 0.98, duration: 0.3, ease: "power2.in" })
      .to(overlayRef.current, { autoAlpha: 0, duration: 0.25, ease: "power1.in" }, "-=0.12");
  }, []);

  // Escape key: animate out instead of closing instantly.
  useEffect(() => {
    const dialog = dialogRef.current;
    const onCancel = (event) => {
      event.preventDefault();
      close();
    };
    // The browser may still close the dialog itself (for example a second Escape press);
    // keep page scroll and component state in step when that happens.
    const onClose = () => {
      document.documentElement.style.overflow = "";
      setOpen(false);
    };
    dialog?.addEventListener("cancel", onCancel);
    dialog?.addEventListener("close", onClose);
    return () => {
      dialog?.removeEventListener("cancel", onCancel);
      dialog?.removeEventListener("close", onClose);
    };
  }, [close]);

  const copy = COPY[intent];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="enquiry-dialog-title"
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 text-white backdrop:bg-transparent"
    >
      <div
        ref={overlayRef}
        aria-hidden="true"
        onClick={close}
        className="invisible fixed inset-0 bg-black/70 backdrop-blur-sm"
      />

      <div className="pointer-events-none relative flex min-h-full items-center justify-center px-4 py-10 sm:px-6">
        <div
          ref={panelRef}
          className="pointer-events-auto invisible relative w-full max-w-[620px] border border-gold bg-[#063120] px-6 pb-10 pt-12 shadow-[0_30px_80px_rgba(0,0,0,0.45)] sm:px-[56px] sm:pb-[56px] sm:pt-[52px]"
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-3 top-3 flex size-11 items-center justify-center text-white/80 transition-colors hover:text-gold-light"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
              <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </button>

          <p className="js-anim eyebrow text-gold-pale">
            {copy.eyebrow}
          </p>
          <h2
            id="enquiry-dialog-title"
            className="js-anim mb-10 mt-3 font-script text-[30px] font-normal leading-[1.2] sm:text-[38px]"
          >
            {copy.title}
          </h2>

          {open && <EnquiryForm key={session} idPrefix="dialog" intent={intent} brochure={brochure} />}
        </div>
      </div>
    </dialog>
  );
}
