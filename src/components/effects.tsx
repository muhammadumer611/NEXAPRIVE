"use client";

import { useEffect } from "react";

/** Smooth wheel scrolling for mouse users, and the light and tilt that follow the pointer on cards. */
export function Effects() {
  useEffect(() => {
    const root = document.documentElement;
    const light = (e: PointerEvent) => {
      if (e.pointerType === "mouse") { root.style.setProperty("--lx", (e.clientX / window.innerWidth * 2 - 1).toFixed(3)); root.style.setProperty("--ly", (e.clientY / window.innerHeight * 2 - 1).toFixed(3)); }
      const card = (e.target as Element | null)?.closest?.<HTMLElement>("[data-lit]");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`); card.style.setProperty("--my", `${e.clientY - r.top}px`);
      card.style.setProperty("--px", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3)); card.style.setProperty("--py", ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
    };
    window.addEventListener("pointermove", light, { passive: true });
    let stop = () => {}, gone = false;
    if (window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
      void import("lenis").then(({ default: Lenis }) => {
        if (gone) return;
        const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.14, prevent: (node) => !!node.closest("dialog") });
        stop = () => lenis.destroy();
      });
    }
    return () => { gone = true; stop(); window.removeEventListener("pointermove", light); };
  }, []);
  return null;
}
