"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { IconLogout } from "@/components/ui/Icons";
import { useAuth } from "@/providers/AuthProvider";

interface PortalHeaderProps {
  userName: string;
  companyName: string;
  plan?: string | null;
}

export default function PortalHeader({
  userName,
  companyName,
  plan,
}: PortalHeaderProps) {
  const { t } = useLanguage();
  const { logout } = useAuth();

  return (
    <header className="border-b border-white/10 bg-navy-950">
      <div className="container flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:py-10">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="break-words text-h3 font-bold text-white sm:text-[1.875rem]">
              {t.portal.greeting}, {userName}
            </h1>
            {plan && (
              <span className="inline-flex items-center rounded-full border border-turquoise/30 bg-turquoise/10 px-3 py-1 text-xs font-semibold text-turquoise">
                {plan}
              </span>
            )}
          </div>
          <p className="break-words text-lead text-white/60">
            {companyName} — {t.portal.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          aria-label={t.portal.signOutLabel}
          className="btn-ghost-light self-start border-white/25 !px-5 !text-sm text-white hover:border-white/50 hover:bg-white/10 active:scale-[0.98] sm:self-auto shrink-0"
        >
          <IconLogout className="h-4 w-4 shrink-0" />
          <span>{t.portal.signOut}</span>
        </button>
      </div>
    </header>
  );
}
