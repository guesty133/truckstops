
import type { Station } from "@/lib/types/station";

type Props = {
  station: Station;
};

export default function StationJsonLd({ station }: Props) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  const schema = {
    "@context": "https://schema.org",
    "@type": "GasStation",
    name: station.name,
    description: station.description || undefined,
    telephone: station.phone || undefined,
    address: station.address
      ? {
          "@type": "PostalAddress",
          streetAddress: station.address,
          addressLocality: station.city || undefined,
          addressRegion: station.province || undefined,
          addressCountry: "ZA",
        }
      : undefined,
    geo:
      station.latitude !== null && station.longitude !== null
        ? {
            "@type": "GeoCoordinates",
            latitude: station.latitude,
            longitude: station.longitude,
          }
        : undefined,
    openingHours: station.open_24_7
      ? "Mo-Su 00:00-23:59"
      : undefined,
    url: siteUrl
      ? `${siteUrl.replace(/\/$/, "")}/stations/${station.slug}`
      : undefined,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}
