import { useLayoutEffect } from "react";

const revealSelector = "[data-reveal]";

export function useLandingMotion() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const elements = Array.from(document.querySelectorAll<HTMLElement>(revealSelector));
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    root.classList.add("motion-ready");

    let introPrepareFrame = 0;
    let introRunFrame = 0;
    if (!prefersReducedMotion) {
      root.classList.add("intro-ready");
      introPrepareFrame = window.requestAnimationFrame(() => {
        void root.offsetWidth;
        introRunFrame = window.requestAnimationFrame(() => root.classList.add("intro-running"));
      });
    }

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));

      return () => {
        window.cancelAnimationFrame(introPrepareFrame);
        window.cancelAnimationFrame(introRunFrame);
        root.classList.remove("intro-ready", "intro-running");
        root.classList.remove("motion-ready");
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8%", threshold: 0.08 },
    );

    elements.forEach((element) => observer.observe(element));

    return () => {
      window.cancelAnimationFrame(introPrepareFrame);
      window.cancelAnimationFrame(introRunFrame);
      observer.disconnect();
      root.classList.remove("intro-ready", "intro-running");
      root.classList.remove("motion-ready");
    };
  }, []);
}
