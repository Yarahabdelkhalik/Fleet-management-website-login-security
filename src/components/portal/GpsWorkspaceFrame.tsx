"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { IconArrow, serviceIcons } from "@/components/ui/Icons";
import { ROUTES } from "@/config/routes";
import type { ServiceDefinition } from "@/config/services";

const BASE_PATH =
  process.env.NEXT_PUBLIC_BASE_PATH ||
  (process.env.NEXT_PUBLIC_GITHUB_PAGES === "true" ? "/Fleet-management-website" : "");

const GPS_APP_URL =
  process.env.NEXT_PUBLIC_GPS_APP_URL?.trim() || `${BASE_PATH}/gps-app/index.html`;

const IS_EXTERNAL_GPS_URL = /^https?:\/\//i.test(GPS_APP_URL);

interface GpsWorkspaceFrameProps {
  service: ServiceDefinition;
  title: string;
}

export default function GpsWorkspaceFrame({ service, title }: GpsWorkspaceFrameProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFrameLoaded, setIsFrameLoaded] = useState(false);
  const [bundleStatus, setBundleStatus] = useState<"checking" | "ready" | "missing">(
    IS_EXTERNAL_GPS_URL ? "ready" : "checking"
  );
  const [reloadNonce, setReloadNonce] = useState(0);

  const ServiceIcon = serviceIcons[service.icon];

  const checkBundleAvailability = useCallback(() => {
    if (IS_EXTERNAL_GPS_URL) {
      setBundleStatus("ready");
      return;
    }

    let cancelled = false;
    setBundleStatus("checking");
    setIsFrameLoaded(false);

    fetch(GPS_APP_URL, { method: "HEAD", cache: "no-store" })
      .then((res) => {
        if (!cancelled) {
          setBundleStatus(res.ok ? "ready" : "missing");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBundleStatus("missing");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return checkBundleAvailability();
  }, [checkBundleAvailability, reloadNonce]);

  // Listen for "Exit System" messages posted from the embedded GPS app
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data && typeof event.data === "object" && event.data.type === "awa-gps-exit") {
        router.push(ROUTES.PORTAL);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [router]);

  // Allow pressing Escape to exit fullscreen mode
  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  const frameSrc = reloadNonce > 0 ? `${GPS_APP_URL}?r=${reloadNonce}` : GPS_APP_URL;

  return (
    <section
      aria-label={title}
      className={
        isFullscreen
          ? "fixed inset-0 z-[70] flex h-dvh w-screen flex-col bg-[#eff2f7]"
          : "flex h-[calc(100dvh-80px)] w-full flex-col bg-[#eff2f7] md:h-[calc(100dvh-84px)]"
      }
    >
      {/* Compact Portal Top Bar */}
      <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-line bg-white px-4 sm:px-6">
        <Link
          href={ROUTES.PORTAL}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-offwhite sm:text-sm"
        >
          <span className="inline-flex rotate-180" aria-hidden="true">
            <IconArrow className="h-3.5 w-3.5" />
          </span>
          <span>{t.portal.backToServices}</span>
        </Link>

        <div className="flex min-w-0 items-center gap-2">
          <span
            style={{ backgroundColor: service.brandColor }}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white"
          >
            <ServiceIcon className="h-4 w-4" />
          </span>
          <h1 className="truncate text-sm font-bold text-ink sm:text-base">{title}</h1>
        </div>

        <button
          type="button"
          onClick={() => setIsFullscreen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-offwhite sm:text-sm"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0"
          >
            {isFullscreen ? (
              <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
            ) : (
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
            )}
          </svg>
          <span className="hidden sm:inline">
            {isFullscreen ? t.portal.exitFullscreen : t.portal.fullscreen}
          </span>
        </button>
      </div>

      {/* Embedded GPS Application Stage */}
      <div className="relative min-h-0 flex-1 w-full bg-[#eff2f7]">
        {bundleStatus === "missing" ? (
          <div className="flex h-full w-full items-center justify-center p-6">
            <div className="w-full max-w-lg rounded-[24px] border border-line bg-white p-7 text-center shadow-panel sm:p-9">
              <div
                style={{ backgroundColor: service.brandColor }}
                className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl text-white"
              >
                <ServiceIcon className="h-7 w-7" />
              </div>

              <h2 className="mt-5 text-xl font-bold text-ink">
                {t.portal.gpsNotBuiltTitle}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                {t.portal.gpsNotBuiltDesc}
              </p>

              <pre
                dir="ltr"
                className="mt-5 overflow-x-auto rounded-xl border border-line bg-navy-950 px-4 py-3 text-start text-xs font-mono text-white"
              >
                npm run setup:gps
              </pre>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  className="btn-primary !min-h-[44px] !px-6 !text-sm"
                >
                  {t.portal.retry}
                </button>
                <Link
                  href={ROUTES.PORTAL}
                  className="btn-ghost-dark !min-h-[44px] !px-6 !text-sm"
                >
                  {t.portal.backToServices}
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <>
            {(bundleStatus === "checking" || !isFrameLoaded) && (
              <div
                role="status"
                aria-live="polite"
                className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#eff2f7]"
              >
                <div
                  aria-hidden="true"
                  className="h-9 w-9 animate-spin rounded-full border-2 border-line border-t-ocean-strong"
                />
                <p className="text-sm font-medium text-ink-muted">
                  {t.portal.loadingService}
                </p>
              </div>
            )}

            {bundleStatus === "ready" && (
              <iframe
                ref={iframeRef}
                src={frameSrc}
                title={title}
                onLoad={() => setIsFrameLoaded(true)}
                className="block h-full w-full border-0 bg-[#eff2f7]"
                allow="geolocation; fullscreen"
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}
