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
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-navy-950 px-5 text-white"
      >
        <div
          aria-hidden="true"
          className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-turquoise"
        />
        <p className="text-sm font-medium text-white/70">{t.portal.loading}</p>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={t.portal.loading}
      className="pb-20"
    >
      {/* Header Skeleton */}
      <div className="border-b border-white/10 bg-navy-950 py-8 sm:py-10">
        <div className="container flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <div className="h-8 w-64 animate-pulse rounded-lg bg-white/10" />
            <div className="h-5 w-48 animate-pulse rounded-lg bg-white/[0.06]" />
          </div>
          <div className="h-11 w-32 animate-pulse rounded-full bg-white/10" />
        </div>
      </div>

      {/* Section Title + 8-Card Grid Skeleton */}
      <div className="container mt-12">
        <div className="space-y-3">
          <div className="h-9 w-52 animate-pulse rounded-lg bg-white/10" />
          <div className="h-5 w-full max-w-xl animate-pulse rounded-lg bg-white/[0.06]" />
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="flex min-h-[300px] animate-pulse flex-col justify-between rounded-[24px] border border-white/[0.06] bg-navy-800/40 p-7"
            >
              <div className="space-y-3.5">
                <div className="h-6 w-3/4 rounded-md bg-white/10" />
                <div className="h-4 w-full rounded-md bg-white/[0.06]" />
                <div className="h-4 w-5/6 rounded-md bg-white/[0.06]" />
              </div>
              <div className="h-10 w-36 rounded-full bg-white/10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
