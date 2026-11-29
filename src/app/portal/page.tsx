"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import PortalHeader from "@/components/portal/PortalHeader";
import PortalLoadingSkeleton from "@/components/portal/PortalLoadingSkeleton";
import ServiceCard from "@/components/portal/ServiceCard";
import { IconClose, serviceIcons } from "@/components/ui/Icons";
import Reveal from "@/components/ui/Reveal";
import { SERVICE_CATALOG, type ServiceId } from "@/config/services";
import { useAuth } from "@/providers/AuthProvider";
import { useSubscription } from "@/providers/SubscriptionProvider";

interface StopNoticeTarget {
  icon: ServiceId;
  title: string;
  brandColor: string;
}

export default function PortalPage() {
  const { user } = useAuth();
  const { isServiceActive, isLoaded } = useSubscription();
  const { t, lang } = useLanguage();
  const [stopNotice, setStopNotice] = useState<StopNoticeTarget | null>(null);

  useEffect(() => {
    if (!stopNotice) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setStopNotice(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stopNotice]);

  if (!user || !isLoaded) {
    return <PortalLoadingSkeleton variant="portal" />;
  }

  const NoticeIcon = stopNotice ? serviceIcons[stopNotice.icon] : null;

  return (
    <div className="bg-white pb-20">
      <PortalHeader userName={user.name} />

      <section
        aria-labelledby="portal-services-heading"
        className="container pt-10 sm:pt-12"
      >
        <Reveal>
          <h2 id="portal-services-heading" className="text-h2 font-bold text-ink">
            {t.portal.sectionTitle}
          </h2>
        </Reveal>

        {/* 4x2 Desktop / 2-col Tablet / 1-col Mobile — matches Solutions grid */}
        <div
          role="list"
          className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4"
        >
          {SERVICE_CATALOG.map((service, idx) => {
            const dictItem = t.solutions.items.find(
              (item) => item.id === service.id
            );
            const displayTitle = dictItem?.title ?? service.title;

            return (
              <div key={service.id} role="listitem" className="h-full">
                <Reveal delay={idx * 75} className="h-full">
                  <ServiceCard
                    service={service}
                    isSubscribed={isServiceActive(service.id)}
                    onStop={() =>
                      setStopNotice({
                        icon: service.icon,
                        title: displayTitle,
                        brandColor: service.brandColor,
                      })
                    }
                    dictionaryItem={dictItem}
                    lang={lang}
                  />
                </Reveal>
              </div>
            );
          })}
        </div>
      </section>

      {/* Deactivation Contact Notice Modal */}
      {stopNotice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="stop-notice-title"
          aria-describedby="stop-notice-desc"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 px-5 py-8 backdrop-blur-sm fade-in"
          onClick={() => setStopNotice(null)}
        >
          <div
            className="relative w-full max-w-md rounded-[24px] border border-line bg-white p-7 text-center shadow-lift sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setStopNotice(null)}
              aria-label={t.portal.stopNoticeConfirm}
              className="absolute end-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-offwhite hover:text-ink"
            >
              <IconClose className="h-5 w-5" />
            </button>

            {NoticeIcon && (
              <div
                style={{ backgroundColor: stopNotice.brandColor }}
                className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-sm"
              >
                <NoticeIcon className="h-7 w-7" />
              </div>
            )}

            <h3
              id="stop-notice-title"
              className="mt-5 text-xl font-bold text-ink"
            >
              {t.portal.stopNoticeTitle}
            </h3>

            <p className="mt-1.5 text-sm font-semibold text-ocean-strong">
              {stopNotice.title}
            </p>

            <p
              id="stop-notice-desc"
              className="mt-3 text-base leading-relaxed text-ink-muted"
            >
              {t.portal.stopNoticeMessage}
            </p>

            <div className="mt-7">
              <button
                type="button"
                onClick={() => setStopNotice(null)}
                className="btn-primary w-full"
              >
                {t.portal.stopNoticeConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
