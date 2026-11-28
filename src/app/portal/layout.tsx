"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import PortalLoadingSkeleton from "@/components/portal/PortalLoadingSkeleton";
import Navbar from "@/components/sections/Navbar";
import { ROUTES } from "@/config/routes";
import { useAuth } from "@/providers/AuthProvider";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(ROUTES.LOGIN);
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return <PortalLoadingSkeleton variant="fullscreen" />;
  }

  return (
    <>
      <Navbar forceTone="dark" />
      <main id="main-content" className="min-h-screen overflow-x-clip bg-navy-950 pt-20 md:pt-[84px]">
        {children}
      </main>
    </>
  );
}
