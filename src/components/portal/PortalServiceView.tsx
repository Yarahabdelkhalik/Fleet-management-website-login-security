"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { IconArrow } from "@/components/ui/Icons";
import { ROUTES } from "@/config/routes";
import type { ServiceDefinition } from "@/config/services";
import { useSubscription } from "@/providers/SubscriptionProvider";

interface PortalServiceViewProps {
  service: ServiceDefinition;
}

export default function PortalServiceView({ service }: PortalServiceViewProps) {
  const router = useRouter();
  const { isServiceActive, isLoaded } = useSubscription();
  const { t } = useLanguage();

  const hasAccess = isServiceActive(service.id);

  useEffect(() => {
    if (isLoaded && !hasAccess) {
      router.replace(ROUTES.PORTAL);
    }
  }, [isLoaded, hasAccess, router]);

  if (!isLoaded) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="container flex min-h-[60vh] flex-col items-center justify-center gap-4 py-16 text-center text-white"
      >
        <div
          aria-hidden="true"
          className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-turquoise"
        />
        <p className="text-sm font-medium text-white/70">
          {t.portal.loadingService}
        </p>
      </div>
    );
  }

  if (!hasAccess) {
    return null;
  }

  const dictItem = t.solutions.items.find((item) => item.id === service.id);

  return (
    <section
      aria-labelledby="portal-service-heading"
      className="container flex min-h-[calc(100vh-84px)] flex-col items-center justify-center py-16 text-center"
    >
      {/* Colored Brand Accent Bar */}
      <div
        aria-hidden="true"
        className="mx-auto mb-8 h-1.5 w-20 rounded-full"
        style={{ backgroundColor: service.brandColor }}
      />

      <h1
        id="portal-service-heading"
        className="max-w-3xl text-h2 font-bold text-white"
      >
        {dictItem?.title ?? service.title}
      </h1>

      <p className="mx-auto mt-4 max-w-prose text-lead text-white/60">
        {dictItem?.description ?? service.description}
      </p>

      {/* Coming Soon Status Badge */}
      <div className="mt-10 inline-flex items-center gap-2.5 rounded-full border border-white/[0.12] bg-white/[0.08] px-6 py-3 text-sm font-medium text-white/80">
        <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-turquoise opacity-75 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-turquoise" />
        </span>
        <span>{t.portal.comingSoonBadge}</span>
      </div>

      {/* Back to Portal */}
      <div className="mt-10">
        <Link
          href={ROUTES.PORTAL}
          className="btn-ghost-light !border-white/20 hover:!bg-white/10"
        >
          <span className="inline-flex rotate-180" aria-hidden="true">
            <IconArrow className="h-4 w-4" />
          </span>
          <span>{t.portal.backToServices}</span>
        </Link>
      </div>
    </section>
  );
}
