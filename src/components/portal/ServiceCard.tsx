"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { IconArrow, IconLock } from "@/components/ui/Icons";
import type { ServiceDefinition } from "@/config/services";
import type { Dictionary, Lang } from "@/content/dictionary";

export type SolutionDictionaryItem = Dictionary["solutions"]["items"][number];

interface ServiceCardProps {
  service: ServiceDefinition;
  isSubscribed: boolean;
  dictionaryItem?: SolutionDictionaryItem;
  lang: Lang;
}

export default function ServiceCard({
  service,
  isSubscribed,
  dictionaryItem,
}: ServiceCardProps) {
  const { t } = useLanguage();
  const tooltipId = useId();
  const [tooltipOpen, setTooltipOpen] = useState(false);

  const title = dictionaryItem?.title ?? service.title;
  const description = dictionaryItem?.description ?? service.description;

  if (isSubscribed) {
    return (
      <Link
        href={service.route}
        style={{ backgroundColor: service.brandColor }}
        className="group flex h-full min-h-[300px] cursor-pointer flex-col justify-between rounded-[24px] p-7 text-white shadow-panel transition duration-300 ease-out hover:-translate-y-2 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950 will-change-transform"
      >
        <div className="space-y-3.5">
          <h3 className="break-words text-xl font-bold leading-snug text-white">
            {title}
          </h3>
          <p className="break-words text-sm leading-relaxed text-white">
            {description}
          </p>
        </div>

        <div className="pt-7">
          <span className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors group-hover:bg-white/30">
            <span>{t.portal.openService}</span>
            <IconArrow className="h-4 w-4 text-white transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
          </span>
        </div>
      </Link>
    );
  }

  return (
    <div
      role="group"
      tabIndex={0}
      aria-disabled="true"
      aria-label={`${title} — ${t.portal.notIncluded}`}
      aria-describedby={tooltipId}
      onClick={() => setTooltipOpen((prev) => !prev)}
      onMouseLeave={() => setTooltipOpen(false)}
      onBlur={() => setTooltipOpen(false)}
      className="group relative flex h-full min-h-[300px] cursor-not-allowed select-none flex-col justify-between rounded-[24px] border border-white/[0.08] bg-[#1B2335] p-7 text-white/50 shadow-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
    >
      {/* Hover / Focus / Tap Tooltip */}
      <div
        id={tooltipId}
        role="tooltip"
        className={`pointer-events-none absolute bottom-full left-1/2 z-20 mb-2.5 w-max max-w-[calc(100%-1rem)] -translate-x-1/2 rounded-lg border border-white/15 bg-navy px-3.5 py-2 text-center text-xs font-medium text-white shadow-lift transition-all duration-200 ${
          tooltipOpen
            ? "translate-y-0 opacity-100"
            : "translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
        }`}
      >
        {t.portal.notIncluded}
      </div>

      {/* Top-End Lock Badge */}
      <div className="absolute end-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-white/55">
        <IconLock className="h-3.5 w-3.5 shrink-0" />
        <span>{t.portal.locked}</span>
      </div>

      <div className="space-y-3.5 opacity-60">
        <h3 className="break-words pe-24 text-xl font-bold leading-snug text-white/80">
          {title}
        </h3>
        <p className="break-words text-sm leading-relaxed text-white/65">
          {description}
        </p>
      </div>

      <div className="pt-7">
        <span
          aria-hidden="true"
          className="inline-flex min-h-[48px] cursor-not-allowed items-center gap-2 rounded-full bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-white/35"
        >
          <IconLock className="h-3.5 w-3.5 shrink-0" />
          <span>{t.portal.notAvailable}</span>
        </span>
      </div>
    </div>
  );
}
