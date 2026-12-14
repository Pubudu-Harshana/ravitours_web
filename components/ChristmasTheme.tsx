"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Sparkles, X } from "lucide-react";

/**
 * Master toggle for all Christmas / Holiday UI elements.
 * Set to `false` after the holiday season to cleanly disable all festive decorations.
 */
export const CHRISTMAS_THEME_ENABLED = true;

const BANNER_DISMISSED_KEY = "ravi_christmas_banner_dismissed";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  swayOffset: number;
}

/**
 * Subtle, lightweight falling snow canvas overlay.
 * Uses pointer-events-none and respects prefers-reduced-motion.
 */
export function ChristmasSnowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!CHRISTMAS_THEME_ENABLED) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakeCount = Math.min(55, Math.max(28, Math.floor(width / 28)));
    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.2 + 1.0,
      speedY: Math.random() * 0.65 + 0.35,
      speedX: (Math.random() - 0.5) * 0.25,
      opacity: Math.random() * 0.45 + 0.25,
      swayOffset: Math.random() * Math.PI * 2,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    let tick = 0;
    const render = () => {
      tick += 0.012;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(tick + f.swayOffset) * 0.28;

        if (f.y > height + f.radius) {
          f.y = -f.radius;
          f.x = Math.random() * width;
        }
        if (f.x > width + f.radius) {
          f.x = -f.radius;
        } else if (f.x < -f.radius) {
          f.x = width + f.radius;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        ctx.fill();
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        window.cancelAnimationFrame(animationFrameId);
        ctx.clearRect(0, 0, width, height);
      } else {
        animationFrameId = window.requestAnimationFrame(render);
      }
    };

    motionQuery.addEventListener("change", handleMotionChange);
    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  if (!CHRISTMAS_THEME_ENABLED) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-40 pointer-events-none"
    />
  );
}

const subscribeNoop = () => () => {};
const getIsDismissedSnapshot = () => {
  try {
    return sessionStorage.getItem(BANNER_DISMISSED_KEY) === "true";
  } catch {
    return false;
  }
};
const getIsDismissedServerSnapshot = () => false;

/**
 * Slim, dismissible holiday greeting banner for the top of the page.
 */
export function ChristmasBanner() {
  const storedDismissed = useSyncExternalStore(
    subscribeNoop,
    getIsDismissedSnapshot,
    getIsDismissedServerSnapshot
  );
  const [dismissed, setDismissed] = useState(false);

  if (!CHRISTMAS_THEME_ENABLED || storedDismissed || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(BANNER_DISMISSED_KEY, "true");
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div
      role="region"
      aria-label="Holiday greeting"
      className="relative bg-gradient-to-r from-[#021b30] via-[#07345A] to-[#021b30] text-slate-100 border-b border-[#F6A623]/30 py-1.5 px-4"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 pr-7 text-[11px] sm:text-xs font-medium tracking-wide text-center">
        <Sparkles className="w-3.5 h-3.5 text-[#F6A623] shrink-0" aria-hidden="true" />
        <span>
          <span className="text-[#F6A623] font-semibold">Season&apos;s Greetings</span>
          <span className="mx-1.5 text-white/40">•</span>
          <span>
            Wishing you warm Sri Lankan adventures &amp; joyful holidays from Ravi Tours &amp; Travels
          </span>
        </span>
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss holiday greeting"
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

/**
 * Tasteful glassmorphic holiday badge for the hero section.
 */
export function ChristmasHeroBadge() {
  if (!CHRISTMAS_THEME_ENABLED) return null;

  return (
    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-[#F6A623]/40 text-xs sm:text-sm font-medium tracking-wide text-slate-100 shadow-sm">
      <span
        className="w-2 h-2 rounded-full bg-[#DC2626] ring-2 ring-[#F6A623]/70 shrink-0"
        aria-hidden="true"
      />
      <span>Season&apos;s Greetings • Merry Christmas</span>
    </div>
  );
}

interface SantaCapProps {
  className?: string;
}

/**
 * Clean vector Santa cap positioned snugly over a logo mark or initial letter.
 */
export function SantaCap({ className = "" }: SantaCapProps) {
  if (!CHRISTMAS_THEME_ENABLED) return null;

  return (
    <svg
      viewBox="0 0 64 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Cap main crimson body */}
      <path
        d="M10 34C12 17 24 6 41 7C49 7.5 55 11.5 57 17C51 15.5 46 18 45 23C43 27 45 31 46 34H10Z"
        fill="#DC2626"
      />
      {/* Subtle shading fold */}
      <path
        d="M18 33C20 20 29 12 42 11C35 16 32 24 33 33H18Z"
        fill="#B91C1C"
        opacity="0.45"
      />
      {/* White pom-pom at tip */}
      <circle cx="56" cy="18" r="6" fill="#FFFFFF" />
      <circle cx="56" cy="18" r="6" stroke="#E2E8F0" strokeWidth="1" />
      {/* Fluffy white trim cuff */}
      <rect
        x="6"
        y="31"
        width="43"
        height="11"
        rx="5.5"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1"
      />
    </svg>
  );
}
