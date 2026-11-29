"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { IconLogout } from "@/components/ui/Icons";
import { useAuth } from "@/providers/AuthProvider";

interface PortalHeaderProps {
  userName: string;
}

export default function PortalHeader({ userName }: PortalHeaderProps) {
  const { t } = useLanguage();
  const { logout } = useAuth();

  return (
    <header className="border-b border-line bg-offwhite/70">
      <div className="container flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:py-8">
        <div className="min-w-0">
          <h1 className="break-words text-h3 font-bold text-ink sm:text-[1.875rem]">
            {t.portal.greeting}, {userName}
          </h1>
        </div>

        <button
          type="button"
          onClick={logout}
          aria-label={t.portal.signOutLabel}
          className="btn-ghost-dark shrink-0 self-start bg-white !px-5 !text-sm hover:bg-mist active:scale-[0.98] sm:self-auto"
        >
          <IconLogout className="h-4 w-4 shrink-0" />
          <span>{t.portal.signOut}</span>
        </button>
      </div>
    </header>
  );
}
