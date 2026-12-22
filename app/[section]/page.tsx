import { notFound } from "next/navigation";
import { SectionPage } from "@/components/section-page";
import { siteSections, type SiteSection } from "@/lib/demo-data";

export function generateStaticParams() {
  return Object.keys(siteSections).map((section) => ({ section }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!(section in siteSections)) notFound();
  return <SectionPage section={section as SiteSection} />;
}
