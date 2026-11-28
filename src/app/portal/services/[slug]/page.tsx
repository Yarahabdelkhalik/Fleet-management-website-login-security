import React from "react";
import { notFound } from "next/navigation";
import PortalServiceView from "@/components/portal/PortalServiceView";
import { getServiceBySlug, SERVICE_CATALOG } from "@/config/services";

export function generateStaticParams() {
  return SERVICE_CATALOG.map((service) => ({ slug: service.slug }));
}

export default async function PortalServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  return <PortalServiceView service={service} />;
}
