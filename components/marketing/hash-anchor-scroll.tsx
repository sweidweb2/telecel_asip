"use client";

import { useEffect } from "react";

/**
 * Streamed pages render after the browser's own `#hash` jump, and images or
 * fonts can still move the target afterwards. This scrolls to the hash target
 * once mounted and settles it again after load, unless the visitor has
 * already scrolled themselves.
 */
export function HashAnchorScroll() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;

    let userScrolled = false;
    const markUser = () => {
      userScrolled = true;
    };
    const jump = () => {
      if (userScrolled) return;
      const target = document.getElementById(id);
      if (!target) return;
      // Instant: a correction, not an animation (and safe for reduced motion).
      target.scrollIntoView({ block: "start", behavior: "instant" });
    };

    jump();
    const settle = [
      window.setTimeout(jump, 400),
      window.setTimeout(jump, 1200),
    ];
    window.addEventListener("load", jump, { once: true });
    window.addEventListener("wheel", markUser, { passive: true, once: true });
    window.addEventListener("touchmove", markUser, { passive: true, once: true });
    window.addEventListener("keydown", markUser, { once: true });

    return () => {
      settle.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("load", jump);
      window.removeEventListener("wheel", markUser);
      window.removeEventListener("touchmove", markUser);
      window.removeEventListener("keydown", markUser);
    };
  }, []);

  return null;
}
