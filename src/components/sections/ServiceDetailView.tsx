"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import {
  serviceDetailedOverview,
  serviceReportScreens,
  serviceReportsSectionCopy,
} from "@/content/serviceReports";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import Reveal from "@/components/ui/Reveal";
import HandUnderline from "@/components/ui/HandUnderline";
import ServiceReportOverlays from "@/components/ui/ServiceReportOverlays";
import { IconArrow, IconCheck } from "@/components/ui/Icons";

const BASE_PATH =
  process.env.NEXT_PUBLIC_BASE_PATH ||
  (process.env.NEXT_PUBLIC_GITHUB_PAGES === "true" ? "/Fleet-management-website" : "");

const detailColors: Record<string, string> = {
  // Row 1: Core Telemetry & Operations
  gps: "#14213D",            // Card 1: Midnight Navy
  maintenance: "#283A88",    // Card 2: Royal Indigo
  fuel: "#2A7EBD",           // Card 3: Corporate Blue
  driver: "#329BCF",         // Card 4: Sky Blue

  // Row 2: Management, Specialized Monitoring & AI
  documents: "#8493A5",      // Card 5: Slate Gray
  cargo: "#48B0B8",          // Card 6: Deep Turquoise
  "ai-assistant": "#65C2C8", // Card 7: Turquoise
  cameras: "#7FC4A5",        // Card 8: Mint Green
};

/** Decorative outline squares around each report screenshot — matching Solutions.tsx */
function ReportDecor() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <span className="absolute -top-6 end-[6%] h-14 w-14 rounded-md border-2 border-sky/30" />
      <span className="absolute -bottom-8 start-[10%] h-10 w-10 rounded-md border-2 border-turquoise/40" />
      <span className="absolute top-1/2 -start-8 h-6 w-6 rounded border-2 border-sky/25" />
    </div>
  );
}

export default function ServiceDetailView({ serviceId }: { serviceId: string }) {
  const { t, lang } = useLanguage();
  const isAr = lang === "ar";

  const idx = t.solutions.items.findIndex((i) => i.id === serviceId);
  const service = idx >= 0 ? t.solutions.items[idx] : t.solutions.items[0];
  const heroBg = detailColors[service.id] ?? detailColors.gps;
  const fullCopy =
    "detailDescription" in service && service.detailDescription
      ? service.detailDescription
      : service.description;

  const isLightCard = ["documents", "ai-assistant", "cameras"].includes(service.id);

  const overview = (serviceDetailedOverview[service.id] ?? serviceDetailedOverview.gps)[lang];
  const reportScreens = serviceReportScreens[service.id] ?? serviceReportScreens.gps;
  const sectionCopy = serviceReportsSectionCopy[lang];

  return (
    <>
      <Navbar forceTone={isLightCard ? "dark" : undefined} />

      <main id="main-content">
        {/* Colored Brand Header */}
        <section
          className="pt-32 pb-16 md:pt-36 md:pb-24 text-white"
          style={{ backgroundColor: heroBg }}
        >
          <div className="container space-y-6">
            <Link
              href="/#solutions"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white hover:text-navy"
            >
              <span className="inline-block rotate-180 rtl:rotate-0">
                <IconArrow className="h-3.5 w-3.5" />
              </span>
              <span>{isAr ? "العودة إلى الحلول" : "Back to Solutions"}</span>
            </Link>

            <div className="max-w-3xl space-y-4">
              <h1 className="text-display font-bold text-white">{service.title}</h1>
              <p className="text-lead text-white/95 max-w-prose">{service.description}</p>
            </div>
          </div>
        </section>

        {/* In-Depth Capabilities & Operational Value */}
        <section className="section bg-offwhite border-b border-line">
          <div className="container space-y-12">
            {/* Header & Strategic Overview */}
            <Reveal className="max-w-4xl space-y-4">
              <h2 className="text-h2 font-bold text-ink [text-wrap:balance]">
                {isAr ? "المزايا والقدرات الرئيسية" : "Key Capabilities & Operational Value"}
              </h2>
              <p className="text-xl font-medium leading-relaxed text-ink [text-wrap:pretty]">
                {fullCopy}
              </p>
              <p className="text-base leading-relaxed text-ink-muted [text-wrap:pretty]">
                {overview.extendedParagraph}
              </p>
            </Reveal>

            {/* 3 Outcome Impact Stat Cards */}
            <Reveal delay={80}>
              <div className="grid gap-5 sm:grid-cols-3">
                {overview.outcomes.map((item) => (
                  <div
                    key={item.label}
                    className="relative overflow-hidden rounded-2xl border border-line bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md hover:border-sky/40"
                  >
                    <p className="text-3xl font-extrabold tracking-tight text-ocean-strong">
                      {item.value}
                    </p>
                    <p className="mt-3 text-sm font-semibold text-ink leading-snug">
                      {item.label}
                    </p>
                    <div className="mt-4 h-1 w-12 rounded-full bg-gradient-to-r from-ocean to-turquoise" />
                  </div>
                ))}
              </div>
            </Reveal>

            {/* What's Included Capabilities Grid */}
            <Reveal delay={120}>
              <div className="rounded-[24px] border border-line bg-white p-7 sm:p-10 shadow-panel">
                <div className="pb-6 border-b border-line">
                  <h3 className="text-xl font-bold text-ink">
                    {isAr ? "ما الذي تشمله الخدمة" : "What's Included"}
                  </h3>
                  <p className="text-sm text-ink-muted mt-1">
                    {isAr
                      ? "قدرات تقنية وتشغيلية مدمجة بالكامل مع أسطولك"
                      : "Turnkey hardware, telemetry, and platform features delivered with this solution."}
                  </p>
                </div>

                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {service.points.map((pt) => (
                    <div
                      key={pt}
                      className="group flex flex-col justify-center rounded-xl border border-line/80 bg-offwhite/50 p-5 transition-all duration-200 hover:bg-white hover:border-ocean/30 hover:shadow-sm"
                    >
                      <p className="text-base font-semibold text-ink leading-snug">
                        {pt}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Detailed Dashboard Reports & Subpage Views (Same Editorial Style + Floating Animated Charts as Homepage) */}
        <section className="section overflow-hidden bg-white border-b border-line">
          <div className="container">
            <Reveal className="mx-auto max-w-3xl space-y-4 text-center">
              <h2 className="text-h2 font-bold text-ink [text-wrap:balance]">
                {(() => {
                  const { heading, highlight } = sectionCopy;
                  const i = highlight ? heading.indexOf(highlight) : -1;
                  if (i < 0) return heading;
                  return (
                    <>
                      {heading.slice(0, i)}
                      <HandUnderline>{highlight}</HandUnderline>
                      {heading.slice(i + highlight.length)}
                    </>
                  );
                })()}
              </h2>
              <p className="mx-auto max-w-prose text-lead text-ink-muted [text-wrap:pretty]">
                {sectionCopy.intro}
              </p>
            </Reveal>

            {/* 2 Alternating Report Rows with Floating Animated Mini-Chart Overlays */}
            <div className="mt-16 space-y-24 md:mt-20 md:space-y-32">
              {reportScreens.map((screen, screenIdx) => {
                const copy = screen[lang];
                const reportFirst = screenIdx % 2 === 1;
                const reportSrc = `${BASE_PATH}/assets/service-reports/${screen.fileKey}.webp`;

                return (
                  <article
                    key={screen.fileKey}
                    className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16"
                  >
                    {/* Copy Column */}
                    <Reveal className={`lg:col-span-5 ${reportFirst ? "lg:order-2" : ""}`}>
                      <h3 className="text-3xl font-bold leading-tight text-ink [text-wrap:balance] sm:text-4xl">
                        {copy.title}
                      </h3>
                      <p className="mt-5 text-lg leading-relaxed text-ink-muted [text-wrap:pretty]">
                        {copy.description}
                      </p>

                      <ul className="mt-6 space-y-3">
                        {copy.highlights.map((pt) => (
                          <li key={pt} className="text-base text-ink">
                            {pt}
                          </li>
                        ))}
                      </ul>
                    </Reveal>

                    {/* Report Screenshot + Floating Animated Chart Overlays Column */}
                    <Reveal
                      delay={120}
                      className={`relative lg:col-span-7 ${reportFirst ? "lg:order-1" : ""}`}
                    >
                      <div className="relative mx-auto max-w-[740px] px-3 pb-8 pt-3 sm:px-6">
                        <ReportDecor />
                        <div className="relative">
                          <div className="overflow-hidden rounded-2xl bg-white shadow-lift ring-1 ring-line">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={reportSrc}
                              alt={copy.alt}
                              width={1600}
                              height={1000}
                              loading="lazy"
                              decoding="async"
                              className="block h-auto w-full"
                            />
                          </div>
                          <ServiceReportOverlays fileKey={screen.fileKey} lang={lang} />
                        </div>
                      </div>
                    </Reveal>
                  </article>
                );
              })}
            </div>

            {/* Custom Reports On-Demand Banner */}
            <Reveal className="mt-24 md:mt-28">
              <div className="relative overflow-hidden rounded-[24px] bg-navy px-7 py-10 sm:px-12 sm:py-14 text-white shadow-lift">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-45"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 12% 20%, rgba(101, 194, 200, 0.28), transparent 45%), radial-gradient(circle at 88% 85%, rgba(42, 126, 189, 0.35), transparent 50%)",
                  }}
                />

                <div className="relative z-10 grid gap-10 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <h2 className="text-2xl sm:text-3xl lg:text-[2.1rem] font-bold leading-tight text-white [text-wrap:balance]">
                      {sectionCopy.customTitle}
                    </h2>
                    <p className="max-w-prose text-base sm:text-lg leading-relaxed text-white/85">
                      {sectionCopy.customDescription}
                    </p>
                  </div>

                  <div className="lg:col-span-5 flex lg:justify-end">
                    <Link
                      href="/#demo"
                      className="btn-primary !min-h-[50px] !px-8 !text-base shadow-lift active:scale-[0.97]"
                    >
                      <span>{sectionCopy.customCta}</span>
                      <IconArrow className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <div className="relative z-10 mt-10 grid gap-4 border-t border-white/15 pt-8 sm:grid-cols-3">
                  {sectionCopy.customPoints.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-xl border border-white/12 bg-white/[0.05] p-5 backdrop-blur-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-turquoise/20 text-turquoise">
                          <IconCheck className="h-3.5 w-3.5" />
                        </span>
                        <h3 className="text-base font-semibold text-white">{item.title}</h3>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
