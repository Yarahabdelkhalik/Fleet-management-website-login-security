"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { IconLock, IconPlay, IconStop, serviceIcons } from "@/components/ui/Icons";
import type { ServiceDefinition } from "@/config/services";
import type { Dictionary, Lang } from "@/content/dictionary";

export type SolutionDictionaryItem = Dictionary["solutions"]["items"][number];

interface ServiceCardProps {
  service: ServiceDefinition;
  isSubscribed: boolean;
  onStop?: () => void;
  dictionaryItem?: SolutionDictionaryItem;
  lang: Lang;
}

export default function ServiceCard({
  service,
  isSubscribed,
  onStop,
  dictionaryItem,
}: ServiceCardProps) {
  const { t } = useLanguage();
  const tooltipId = useId();
  const [tooltipOpen, setTooltipOpen] = useState(false);

  const title = dictionaryItem?.title ?? service.title;
  const ServiceIcon = serviceIcons[service.icon];

  if (isSubscribed) {
    return (
      <article
        style={{ backgroundColor: service.brandColor }}
        className="group flex h-full min-h-[240px] flex-col justify-between rounded-[24px] p-6 text-white shadow-panel transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-lift will-change-transform"
      >
        <div className="space-y-4">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
            <ServiceIcon className="h-7 w-7 text-white" />
          </div>

          <h3 className="break-words text-lg font-bold leading-snug text-white sm:text-xl">
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-2.5 pt-6">
          <Link
            href={service.route}
            aria-label={`${t.portal.startServiceLabel}: ${title}`}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy shadow-sm transition-all duration-200 hover:bg-white/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
          >
            <IconPlay className="h-3.5 w-3.5 shrink-0" />
            <span>{t.portal.startService}</span>
          </Link>

          <button
            type="button"
            onClick={onStop}
            aria-label={`${t.portal.stopServiceLabel}: ${title}`}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-white/35 bg-white/15 px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:border-red-300/80 hover:bg-red-500/90 hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
          >
            <IconStop className="h-3.5 w-3.5 shrink-0" />
            <span>{t.portal.stopService}</span>
          </button>
        </div>
      </article>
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
      className="group relative flex h-full min-h-[240px] cursor-not-allowed select-none flex-col justify-between rounded-[24px] border border-line bg-offwhite p-6 text-ink-muted shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean/40"
    >
      {/* Hover / Focus / Tap Tooltip */}
      <div
        id={tooltipId}
        role="tooltip"
        className={`pointer-events-none absolute bottom-full left-1/2 z-20 mb-2.5 w-max max-w-[calc(100%-1rem)] -translate-x-1/2 rounded-lg bg-navy px-3.5 py-2 text-center text-xs font-medium text-white shadow-lift transition-all duration-200 ${
          tooltipOpen
            ? "translate-y-0 opacity-100"
            : "translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
        }`}
      >
        {t.portal.notIncluded}
      </div>

      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-white text-ink-muted/65">
            <ServiceIcon className="h-7 w-7" />
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink-muted">
            <IconLock className="h-3.5 w-3.5 shrink-0" />
            <span>{t.portal.locked}</span>
          </div>
        </div>

        <h3 className="break-words text-lg font-bold leading-snug text-ink/55 sm:text-xl">
          {title}
        </h3>
      </div>

      <div className="pt-6">
        <span
          aria-hidden="true"
          className="inline-flex min-h-[44px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-navy/[0.06] px-5 py-2 text-sm font-semibold text-ink-muted/65"
        >
          <IconLock className="h-3.5 w-3.5 shrink-0" />
          <span>{t.portal.notAvailable}</span>
        </span>
      </div>
    </div>
  );
}
