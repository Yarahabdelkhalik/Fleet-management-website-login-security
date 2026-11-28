"use client";

import React from "react";
import Link from "next/link";
import { ROUTES } from "@/config/routes";
import { siteConfig, isDashboardConfigured } from "@/config/site";

type Props = {
  className?: string;
  children: React.ReactNode;
  /**
   * Retained for backward compatibility with existing callers.
   * When no external dashboard URL is configured, LoginLink routes
   * internally to the dedicated `/login` page (PRD NAV-01).
   */
  whenMissing?: "hide" | "pending";
  onClick?: () => void;
};

export default function LoginLink({ className = "", children, onClick }: Props) {
  if (isDashboardConfigured) {
    return (
      <a href={siteConfig.dashboardUrl} className={className} onClick={onClick}>
        {children}
      </a>
    );
  }

  return (
    <Link href={ROUTES.LOGIN} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
