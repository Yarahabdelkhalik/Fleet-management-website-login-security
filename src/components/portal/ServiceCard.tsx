"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { IconCheck, IconLock, IconPlay, serviceIcons } from "@/components/ui/Icons";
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
  const ServiceIcon = serviceIcons[service.icon];

  // State 1: Available & Subscribed (active card, green Subscribed badge, green clickable Start button)
  if (service.isAvailable && isSubscribed) {
    return (
      <article
        style={{ backgroundColor: service.brandColor }}
        className="group flex h-full min-h-[260px] flex-col justify-between rounded-[24px] p-6 text-white shadow-panel transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-lift will-change-transform"
      >
        {/* Top Row: Prominent Icon + Green "Subscribed" Badge */}
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
            <ServiceIcon className="h-9 w-9 text-white" />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm ring-1 ring-white/25">
            <IconCheck className="h-3.5 w-3.5 shrink-0" />
            <span>{t.portal.subscribed}</span>
          </span>
        </div>

        {/* Centered Service Title */}
        <h3 className="my-5 break-words text-center text-lg font-bold leading-snug text-white sm:text-xl">
          {title}
        </h3>

        {/* Single Centered Green Start Button */}
        <div className="flex justify-center">
          <Link
            href={service.route}
            aria-label={`${t.portal.startServiceLabel}: ${title}`}
            className="inline-flex min-h-[46px] min-w-[148px] items-center justify-center gap-2 rounded-full bg-emerald-600 px-7 py-2.5 text-sm font-semibold text-white shadow-sm ring-1 ring-white/20 transition-all duration-200 hover:bg-emerald-500 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
          >
            <IconPlay className="h-3.5 w-3.5 shrink-0" />
            <span>{t.portal.startService}</span>
          </Link>
        </div>
      </article>
    );
  }

  // State 2: Available & Not Subscribed (soft cool blue-tinted card, muted gray "Not Subscribed" badge & Start button)
  if (service.isAvailable) {
    return (
      <div
        role="group"
        tabIndex={0}
        aria-disabled="true"
        aria-label={`${title} — ${t.portal.notSubscribed}`}
        aria-describedby={tooltipId}
        onClick={() => setTooltipOpen((prev) => !prev)}
        onMouseLeave={() => setTooltipOpen(false)}
        onBlur={() => setTooltipOpen(false)}
        className="group relative flex h-full min-h-[260px] cursor-not-allowed select-none flex-col justify-between rounded-[24px] border border-[#C6D8EA] bg-[#EDF4FB] p-6 text-ink-muted shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean/40"
      >
        <div
          id={tooltipId}
          role="tooltip"
          className={`pointer-events-none absolute bottom-full left-1/2 z-20 mb-2.5 w-max max-w-[calc(100%-1rem)] -translate-x-1/2 rounded-lg bg-navy px-3.5 py-2 text-center text-xs font-medium text-white shadow-lift transition-all duration-200 ${
            tooltipOpen
              ? "translate-y-0 opacity-100"
              : "translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
          }`}
        >
          {t.portal.notSubscribedDesc}
        </div>

        {/* Top Row: Prominent Icon + Muted Gray "Not Subscribed" Badge */}
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-2xl border border-[#C6D8EA] bg-white text-ocean-strong/80 shadow-sm">
            <ServiceIcon className="h-9 w-9" />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD6E2] bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink-muted">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-slate" />
            <span>{t.portal.notSubscribed}</span>
          </span>
        </div>

        {/* Centered Service Title */}
        <h3 className="my-5 break-words text-center text-lg font-bold leading-snug text-ink/85 sm:text-xl">
          {title}
        </h3>

        {/* Single Centered Disabled Gray Start Button */}
        <div className="flex justify-center">
          <button
            type="button"
            disabled
            aria-label={`${t.portal.startServiceLabel}: ${title} (${t.portal.notSubscribed})`}
            className="inline-flex min-h-[46px] min-w-[148px] cursor-not-allowed items-center justify-center gap-2 rounded-full border border-[#C8D4E0] bg-[#DCE5EF] px-7 py-2.5 text-sm font-semibold text-ink-muted/80"
          >
            <IconPlay className="h-3.5 w-3.5 shrink-0" />
            <span>{t.portal.startService}</span>
          </button>
        </div>
      </div>
    );
  }

  // State 3: Unavailable Service (6 other services — recessed neutral gray "Not Available" + disabled gray Start button)
  return (
    <div
      role="group"
      tabIndex={0}
      aria-disabled="true"
      aria-label={`${title} — ${t.portal.notAvailable}`}
      aria-describedby={tooltipId}
      onClick={() => setTooltipOpen((prev) => !prev)}
      onMouseLeave={() => setTooltipOpen(false)}
      onBlur={() => setTooltipOpen(false)}
      className="group relative flex h-full min-h-[260px] cursor-not-allowed select-none flex-col justify-between rounded-[24px] border border-[#E2E6EC] bg-[#F1F3F6] p-6 text-[#8B97A8] shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean/40"
    >
      <div
        id={tooltipId}
        role="tooltip"
        className={`pointer-events-none absolute bottom-full left-1/2 z-20 mb-2.5 w-max max-w-[calc(100%-1rem)] -translate-x-1/2 rounded-lg bg-navy px-3.5 py-2 text-center text-xs font-medium text-white shadow-lift transition-all duration-200 ${
          tooltipOpen
            ? "translate-y-0 opacity-100"
            : "translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
        }`}
      >
        {t.portal.notAvailableDesc}
      </div>

      {/* Top Row: Prominent Muted Icon + "Not Available" Badge */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-2xl border border-[#DFE4EA] bg-[#E7EBF0]/75 text-[#8B97A8]">
          <ServiceIcon className="h-9 w-9" />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE2E9] bg-[#E7EBF0]/80 px-3 py-1.5 text-xs font-medium text-[#7A8799]">
          <IconLock className="h-3.5 w-3.5 shrink-0" />
          <span>{t.portal.notAvailable}</span>
        </span>
      </div>

      {/* Centered Service Title */}
      <h3 className="my-5 break-words text-center text-lg font-bold leading-snug text-[#7A8799] sm:text-xl">
        {title}
      </h3>

      {/* Single Centered Disabled Gray Start Button */}
      <div className="flex justify-center">
        <button
          type="button"
          disabled
          aria-label={`${t.portal.startServiceLabel}: ${title} (${t.portal.notAvailable})`}
          className="inline-flex min-h-[46px] min-w-[148px] cursor-not-allowed items-center justify-center gap-2 rounded-full border border-[#DDE2E9] bg-[#E5E9EF] px-7 py-2.5 text-sm font-semibold text-[#8B97A8]"
        >
          <IconPlay className="h-3.5 w-3.5 shrink-0" />
          <span>{t.portal.startService}</span>
        </button>
      </div>
    </div>
  );
}
