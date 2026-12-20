"use client";

import { useState, useEffect, useRef, type ReactNode } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Download, Calendar, Mail } from "lucide-react";
import SocialIcon from "@/components/shared/SocialIcon";

interface HeroProps {
  eyebrow: string;
  headlinePrefix: string;
  phrases: string[];
  /** Supports `**bold**`. */
  valueProp: string;
  name: string;
  title: string;
  email: string;
  bookingUrl: string;
  links: { id: string; label: string; url: string }[];
  /** Optional portrait, rendered on the server (see `ResponsiveImage`) and passed in. */
  photo?: ReactNode;
}

const ROTATE_INTERVAL = 3000;
const IDLE_START = 12000;

/** Minimal `**bold**` support so copy can emphasise a phrase without shipping a markdown parser. */
function renderEmphasis(text: string) {
  return text.split("**").map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="text-slate-900 dark:text-white font-semibold">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2";
const secondaryButton = `inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-brand-400 dark:hover:border-brand-600 text-slate-700 dark:text-slate-300 font-semibold rounded-xl transition-all duration-200 shadow-sm ${focusRing}`;

const portraitMask = "linear-gradient(to bottom, #000 82%, transparent 100%)";
const portraitFade = { maskImage: portraitMask, WebkitMaskImage: portraitMask } as const;

// Entrance stagger is plain CSS (see `animate-fade-up`) so the text is in the first paint and
// visible before hydration — only the decorative layers below use JavaScript animation.
const stagger = (i: number) => ({ animationDelay: `${i * 0.1}s` });

export default function Hero({
  eyebrow,
  headlinePrefix,
  phrases,
  valueProp,
  name,
  title,
  email,
  bookingUrl,
  links,
  photo,
}: HeroProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], prefersReduced ? ["0%", "0%"] : ["0%", "30%"]);
  const blob1Y = useTransform(scrollYProgress, [0, 1], prefersReduced ? ["0%", "0%"] : ["0%", "20%"]);
  const blob2Y = useTransform(scrollYProgress, [0, 1], prefersReduced ? ["0%", "0%"] : ["0%", "40%"]);

  // Auto-rotating text stops for visitors who prefer reduced motion (WCAG 2.2.2).
  useEffect(() => {
    if (prefersReduced || phrases.length < 2) return;
    // Rotation starts on the first interaction (or after a long idle). Swapping text while the page
    // is still loading would otherwise register as a new, late Largest Contentful Paint.
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = () => {
      cleanup();
      timer = setInterval(() => setPhraseIndex((i) => (i + 1) % phrases.length), ROTATE_INTERVAL);
    };
    const events = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"] as const;
    const cleanup = () => {
      events.forEach((e) => window.removeEventListener(e, start));
      clearTimeout(idle);
    };
    const idle = setTimeout(start, IDLE_START);
    events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
    return () => {
      cleanup();
      clearInterval(timer);
    };
  }, [prefersReduced, phrases.length]);

  return (
    <section
      ref={sectionRef}
      aria-label="Introduction"
      style={{ position: "relative" }}
      className={`relative min-h-[calc(100svh-4rem)] flex ${photo ? "items-end" : "items-center"} overflow-hidden`}
    >
      {/* Background effects — parallax layers */}
      <motion.div className="absolute inset-0 -z-10" aria-hidden="true" style={{ y: bgY }}>
        <div className="absolute inset-0 bg-mesh-light dark:bg-mesh-dark opacity-60" />
        <motion.div className="absolute top-1/4 right-1/4 w-96 h-96 bg-brand-400/10 dark:bg-brand-500/10 rounded-full blur-3xl" style={{ y: blob1Y }} />
        <motion.div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-accent-400/10 dark:bg-accent-500/10 rounded-full blur-3xl" style={{ y: blob2Y }} />
      </motion.div>

      {/* With a portrait the content sits flush with the bottom edge so the cut-out can "stand" on it. */}
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full ${photo ? "pt-20 lg:pt-28 pb-0" : "py-20 lg:py-32"}`}>
        <div className={photo ? "grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-8 lg:gap-16 items-center" : ""}>
          {/* Text column */}
          <div className={photo ? "pb-2 lg:pb-16" : "max-w-4xl"}>
            <div className="mb-6 animate-fade-up" style={stagger(0)}>
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-accent-50 dark:bg-accent-950/40 border border-accent-200 dark:border-accent-800/50 rounded-full text-sm text-accent-700 dark:text-accent-300 font-medium">
                <span className="w-2 h-2 rounded-full bg-accent-500 animate-pulse" aria-hidden="true" />
                {eyebrow}
              </span>
            </div>

            {/* The headline is the LCP element: it is deliberately not opacity-animated so it paints immediately. */}
            <h1
              className={`heading-xl text-slate-900 dark:text-white mb-6${
                photo ? " lg:text-[clamp(2.25rem,3.6vw,3.5rem)]" : ""
              }`}
            >
              {headlinePrefix}
              <br />
              <span className="relative grid overflow-y-clip overflow-x-hidden pb-1">
                {/* Invisible copies reserve the height of the longest phrase → no layout shift while rotating. */}
                {phrases.map((phrase) => (
                  <span key={phrase} className="invisible [grid-area:1/1]" aria-hidden="true">
                    {phrase}
                  </span>
                ))}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={phraseIndex}
                    className="gradient-text [grid-area:1/1]"
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    exit={{ y: "-100%", opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
                  >
                    {phrases[phraseIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </h1>

            <p className="text-xl sm:text-2xl text-slate-700 dark:text-slate-200 font-semibold mb-3 animate-fade-up" style={stagger(2)}>
              {name} · {title}
            </p>

            <p className="body-lg max-w-2xl mb-10 text-slate-600 dark:text-slate-300 animate-fade-up" style={stagger(3)}>
              {renderEmphasis(valueProp)}
            </p>

            <div className="flex flex-wrap gap-3 mb-10 animate-fade-up" style={stagger(4)}>
              <Link
                href="/projects/"
                className={`inline-flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-sm hover:shadow-glow group ${focusRing}`}
              >
                View Projects
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </Link>
              <Link href="/resume/" className={secondaryButton}>
                <Download className="w-4 h-4" aria-hidden="true" />
                Resume
              </Link>
              {bookingUrl ? (
                <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  Book a Call
                </a>
              ) : (
                <Link href="/connect/" className={secondaryButton}>
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  Get in Touch
                </Link>
              )}
            </div>

            <div className="flex items-center gap-2 animate-fade-up" style={stagger(5)}>
              <span className="text-sm text-slate-500 dark:text-slate-400 mr-2">Connect:</span>
              {links.map(({ id, label, url }) => (
                <a
                  key={id}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <SocialIcon id={id} />
                </a>
              ))}
              {email && (
                <a
                  href={`mailto:${email}`}
                  aria-label="Email"
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <SocialIcon id="email" />
                </a>
              )}
            </div>
          </div>

          {/* Portrait column (optional) */}
          {photo && (
            // Transparent cut-out, no frame. Scale only (no opacity): the portrait is the LCP element on large
            // screens and must paint immediately. `origin-bottom` keeps it standing on the section edge.
            <motion.div
              className="flex justify-center lg:justify-end origin-bottom"
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="relative w-64 sm:w-72 lg:w-80 xl:w-[26rem]">
                {/* Soft brand glow behind the figure so it blends into the page background */}
                <div
                  className="absolute inset-x-[-15%] bottom-0 h-4/5 -z-10 rounded-full bg-gradient-to-t from-brand-400/30 via-brand-400/10 to-transparent dark:from-brand-500/25 dark:via-brand-500/10 blur-3xl"
                  aria-hidden="true"
                />
                {/* The photo is cut off at the bottom; fade it out so it melts into the next section. */}
                <div style={portraitFade}>{photo}</div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-2"
          aria-hidden="true"
        >
          <span className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest">Scroll</span>
          <motion.div
            animate={prefersReduced ? undefined : { y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-[1px] h-8 bg-gradient-to-b from-slate-400 to-transparent dark:from-slate-600"
          />
        </motion.div>
      </div>
    </section>
  );
}
