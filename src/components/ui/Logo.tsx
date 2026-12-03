import React from "react";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";

export interface LogoProps {
  tone?: "dark" | "light";
  className?: string;
  height?: number;
}

/**
 * Context-aware brand logo for AWA Fleet Guards:
 * - On Dark Backgrounds (tone="light"): renders /images/brand/awa-logo-light.svg
 * - On Light Backgrounds (tone="dark"): renders /images/brand/awa-logo-dark.svg
 */
export default function Logo({
  tone = "dark",
  className = "h-[48px] sm:h-[52px] md:h-[56px] w-auto",
  height,
}: LogoProps) {
  const logoSrc = assetUrl(
    tone === "light" ? siteConfig.logoWhiteSrc : siteConfig.logoDarkSrc
  );

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logoSrc}
      alt="AWA Fleet Guards Logo"
      className={`object-contain transition-all duration-200 ${className}`}
      style={height ? { height: `${height}px`, width: "auto" } : undefined}
    />
  );
}
