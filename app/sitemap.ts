
import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase/client";
import { provinceSlugs } from "@/lib/utils/provinces";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!siteUrl) {
    throw new Error("NEXT_PUBLIC_SITE_URL is not configured.");
  }

  const { data: stations, error } = await supabase
    .from("stations")
    .select("slug, updated_at")
    .not("slug", "is", null)
    .order("name");

  if (error) {
    throw new Error("Unable to generate station sitemap.");
  }

  const stationUrls: MetadataRoute.Sitemap = (stations ?? [])
    .filter((station) => station.slug)
    .map((station) => ({
      url: `${siteUrl.replace(/\/$/, "")}/stations/${station.slug}`,
      lastModified: station.updated_at
        ? new Date(station.updated_at)
        : new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    }));

    const provinceUrls: MetadataRoute.Sitemap = Object.values(
  provinceSlugs
).map((slug) => ({
  url: `${siteUrl.replace(/\/$/, "")}/${slug}`,
  lastModified: new Date(),
  changeFrequency: "weekly",
  priority: 0.8,
}));

  return [
    {
      url: siteUrl.replace(/\/$/, ""),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...stationUrls,
    ...provinceUrls,
  ];
}
