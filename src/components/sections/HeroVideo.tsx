"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import GlassStoreBadges from "@/components/ui/GlassStoreBadges";
import { IconArrow } from "@/components/ui/Icons";

const BASE_PATH =
  process.env.NEXT_PUBLIC_BASE_PATH ||
  (process.env.NEXT_PUBLIC_GITHUB_PAGES === "true" ? "/Fleet-management-website" : "");

const V = `${BASE_PATH}/assets/hero-video`;

export default function HeroVideo() {
  const { t } = useLanguage();
  const copy = t.hero.showcase;
  const videoRef = useRef<HTMLVideoElement>(null);

  // Autoplay the background film. Browsers only allow autoplay for muted video, and
  // React doesn't always write the `muted` attribute into the HTML, so set it here
  // and retry play() at every point the browser may have blocked it.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");

    const tryPlay = () => {
      if (!v.paused) return;
      const p = v.play();
      if (p) p.catch(() => {});
    };

    tryPlay();
    v.addEventListener("loadeddata", tryPlay);
    v.addEventListener("canplay", tryPlay);

    // Resume when the tab becomes visible again
    const onVisible = () => {
      if (document.visibilityState === "visible") tryPlay();
    };
    document.addEventListener("visibilitychange", onVisible);

    // Fallback for browsers that block autoplay (e.g. iPhone Low Power Mode):
    // start on the first touch, click or scroll.
    const onFirstInteraction = () => {
      tryPlay();
      window.removeEventListener("touchstart", onFirstInteraction);
      window.removeEventListener("click", onFirstInteraction);
      window.removeEventListener("scroll", onFirstInteraction);
    };
    window.addEventListener("touchstart", onFirstInteraction, { passive: true });
    window.addEventListener("click", onFirstInteraction);
    window.addEventListener("scroll", onFirstInteraction, { passive: true });

    return () => {
      v.removeEventListener("loadeddata", tryPlay);
      v.removeEventListener("canplay", tryPlay);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("touchstart", onFirstInteraction);
      window.removeEventListener("click", onFirstInteraction);
      window.removeEventListener("scroll", onFirstInteraction);
    };
  }, []);

  return (
    <section
      id="home"
      aria-label={copy.headline}
      className="relative isolate flex min-h-[100svh] w-full flex-col justify-start overflow-hidden bg-[#0D1629] pt-24 pb-16 sm:pt-28 text-white"
    >
      {/* Full-Bleed Page-Width Background Video */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[10%] -z-20 overflow-hidden">
        <video
          ref={videoRef}
          className="h-full w-full object-cover object-center"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={`${V}/hero-poster.webp`}
          aria-label={copy.videoLabel}
        >
          <source src={`${V}/hero-video-mobile.mp4`} type="video/mp4" media="(max-width: 767px)" />
          <source src={`${V}/hero-video-desktop.mp4`} type="video/mp4" />
        </video>
      </div>

      {/* Graduated Deep Navy Overlay:
          Darkest behind the centered copy, fading smoothly into full transparency over the video stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(180deg, #0D1629 0%, #0D1629 12%, rgba(13, 22, 41, 0.88) 24%, rgba(13, 22, 41, 0.48) 38%, rgba(13, 22, 41, 0) 52%, rgba(13, 22, 41, 0) 100%)",
        }}
      />

      {/* Centered Headline, Subtitle, Explore Solutions CTA & Store Badges */}
      <div className="container relative z-10">
        <div className="mx-auto flex max-w-[780px] flex-col items-center text-center">
          <h1 className="hero-in text-3xl sm:text-4xl lg:text-5xl xl:text-[3.35rem] font-bold tracking-tight text-white [text-wrap:balance] leading-[1.15] drop-shadow-[0_4px_20px_rgba(13,22,41,0.65)]">
            <span className="block">{copy.headlineLine1}</span>
            <span className="mt-1 block">
              <span className="text-turquoise">{copy.headlineAccent}</span>{" "}
              <span>{copy.headlineLine2End}</span>
            </span>
          </h1>

          <p
            className="hero-in mt-3.5 max-w-[660px] text-sm sm:text-base lg:text-lg text-white/85 leading-relaxed [text-wrap:balance] drop-shadow-[0_2px_12px_rgba(13,22,41,0.65)]"
            style={{ ["--d" as string]: "70ms" }}
          >
            {copy.description}
          </p>

          {/* Sole Primary CTA: Explore Solutions */}
          <div
            className="hero-in mt-5 sm:mt-6 flex items-center justify-center"
            style={{ ["--d" as string]: "120ms" }}
          >
            <Link
              href="/#solutions"
              className="btn-primary !min-h-[45px] !px-7 !text-sm shadow-lift active:scale-[0.97]"
            >
              <span>{copy.secondary}</span>
              <IconArrow className="h-4 w-4" />
            </Link>
          </div>

          {/* Enlarged Frosted Glassmorphic App Store & Google Play Badges
              Positioned slightly below Explore Solutions (kept outside .hero-in so backdrop-blur-xl blurs the live <video>) */}
          <GlassStoreBadges className="mt-6 sm:mt-7" />
        </div>
      </div>
    </section>
  );
}
