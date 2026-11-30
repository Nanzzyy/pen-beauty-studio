"use client";

import { useEffect, type RefObject } from "react";
import { usePathname } from "next/navigation";

export function PageMotion() {
  const pathname = usePathname();
  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const frame = requestAnimationFrame(async () => {
      const [gsapModule, triggerModule] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).catch(() => []);
      if (cancelled || !gsapModule || !triggerModule) return;
      const { gsap } = gsapModule;
      gsap.registerPlugin(triggerModule.ScrollTrigger);
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const hero = document.querySelector(".hero");
        if (hero && hero.getBoundingClientRect().bottom > 0 && !location.hash) {
          gsap.timeline({ defaults: { ease: "power3.out", clearProps: "transform,opacity" } })
            .from(hero.querySelectorAll("[data-hero-copy]"), { y: 18, stagger: 0.075, duration: 0.55 })
            .from(hero.querySelector("[data-hero-image]"), { scale: 1.045, xPercent: 2, duration: 0.8 }, 0);
        }
        for (const group of document.querySelectorAll("[data-reveal]")) {
          const targets = group.querySelectorAll("[data-reveal-item]");
          gsap.from(targets.length ? targets : group, {
            y: 18, duration: 0.62, stagger: 0.085, ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: group, start: "top 92%", once: true },
          });
        }
      });
      cleanup = () => media.revert();
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      cleanup?.();
    };
  }, [pathname]);
  return null;
}

export function useEnterMotion(ref: RefObject<HTMLElement | null>, open: boolean) {
  useEffect(() => {
    if (!open || !ref.current) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const element = ref.current;
    void import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(element, { y: 10, opacity: 0.6, duration: 0.25, ease: "power2.out", clearProps: "transform,opacity" });
      });
      cleanup = () => media.revert();
    }).catch(() => {});
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [ref, open]);
}
