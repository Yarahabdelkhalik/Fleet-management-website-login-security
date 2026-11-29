"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageProvider";

interface PortalLoadingSkeletonProps {
  /**
   * "fullscreen" is used by the auth guard before the portal shell mounts.
   * "portal" renders header + 8-card grid placeholders while entitlements load.
   */
  variant?: "fullscreen" | "portal";
}

export default function PortalLoadingSkeleton({
  variant = "fullscreen",
}: PortalLoadingSkeletonProps) {
  const { t } = useLanguage();

  if (variant === "fullscreen") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-5 text-ink"
      >
        <div
          aria-hidden="true"
          className="h-10 w-10 animate-spin rounded-full border-2 border-line border-t-ocean-strong"
        />
        <p className="text-sm font-medium text-ink-muted">{t.portal.loading}</p>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={t.portal.loading}
      className="bg-white pb-20"
    >
      {/* Header Skeleton */}
      <div className="border-b border-line bg-offwhite/70 py-7 sm:py-8">
        <div className="container flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-navy/10" />
          <div className="h-12 w-32 animate-pulse rounded-full bg-navy/10" />
        </div>
      </div>

      {/* Section Title + 8-Card Grid Skeleton */}
      <div className="container pt-10 sm:pt-12">
        <div className="h-9 w-52 animate-pulse rounded-lg bg-navy/10" />

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="flex min-h-[240px] animate-pulse flex-col justify-between rounded-[24px] border border-line bg-offwhite p-6"
            >
              <div className="space-y-4">
                <div className="h-14 w-14 rounded-2xl bg-navy/10" />
                <div className="h-6 w-3/4 rounded-md bg-navy/10" />
              </div>
              <div className="flex items-center gap-2.5 pt-6">
                <div className="h-11 flex-1 rounded-full bg-navy/10" />
                <div className="h-11 flex-1 rounded-full bg-navy/[0.06]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
