"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const DESCRIPTION =
  "Beyond the boundaries of known existence lie infinite realities, forgotten civilizations and worlds that should never have existed.";

/* Headline lines settle by ~1.4s; typing starts just before that so the
   sequence feels continuous rather than delayed. */
const TYPING_START_MS = 1300;
const TYPING_MS = 26;
const PUNCTUATION_PAUSE_MS = 360;

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const HEADLINE_CLASS = "headline mt-7 text-[clamp(2.5rem,7vw,5.4rem)] text-ink";
const DESCRIPTION_CLASS = "mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg";

/**
 * Homepage hero title with a cinematic entrance and a typed description.
 *
 * Server and first client render are identical (typed count starts at 0 and
 * the reduced-motion preference is only applied after mount), so there is no
 * hydration mismatch. The typing effect depends only on the motion
 * preference, so ordinary re-renders never restart it, and its cleanup
 * clears the pending timer on unmount (e.g. navigating away and back).
 */
export function HeroHeadline() {
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (reduceMotion !== false) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let index = 0;

    const step = () => {
      index += 1;
      setCount(index);
      if (index >= DESCRIPTION.length) return;
      const previous = DESCRIPTION[index - 1];
      const delay = previous === "," || previous === "." ? PUNCTUATION_PAUSE_MS : TYPING_MS;
      timer = setTimeout(step, delay);
    };

    timer = setTimeout(step, TYPING_START_MS);
    return () => clearTimeout(timer);
  }, [reduceMotion]);

  if (reduceMotion === true) {
    return (
      <>
        <h1 id="hero-title" className={HEADLINE_CLASS}>
          <span className="block">Reality is only</span>{" "}
          <span className="block text-gradient glow-cyan">the beginning.</span>
        </h1>
        <p className={DESCRIPTION_CLASS}>{DESCRIPTION}</p>
      </>
    );
  }

  const typed = DESCRIPTION.slice(0, count);
  /* The underscore exists only mid-typing: it appears with the first typed
     character and is removed entirely in the same render that completes
     the final character. */
  const showCursor = count > 0 && count < DESCRIPTION.length;

  return (
    <>
      <h1 id="hero-title" className={HEADLINE_CLASS}>
        <motion.span
          className="block"
          initial={{ opacity: 0, y: 14, filter: "blur(8px)", clipPath: "inset(0% 100% 0% 0%)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)", clipPath: "inset(0% 0% 0% 0%)" }}
          transition={{ duration: 0.85, delay: 0.05, ease: EASE }}
        >
          Reality is only
        </motion.span>{" "}
        <motion.span
          className="hero-gradient-sweep block text-gradient glow-cyan"
          initial={{ opacity: 0, y: 14, filter: "blur(8px)", clipPath: "inset(0% 100% 0% 0%)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)", clipPath: "inset(0% 0% 0% 0%)" }}
          transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
        >
          the beginning.
        </motion.span>
      </h1>
      <p className={DESCRIPTION_CLASS}>
        <span className="sr-only">{DESCRIPTION}</span>
        <span aria-hidden="true" className="relative block">
          {/* Invisible full text reserves the final height/wrapping so typing
              never shifts the content below; the typed layer overlays it. */}
          <span className="invisible">{DESCRIPTION}</span>
          <span className="absolute inset-0 overflow-hidden">
            {typed}
            {showCursor ? <span className="hero-type-cursor">_</span> : null}
          </span>
        </span>
      </p>
    </>
  );
}
