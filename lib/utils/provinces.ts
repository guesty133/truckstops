
export const provinceSlugs: Record<string, string> = {
  "Eastern Cape": "eastern-cape",
  "Free State": "free-state",
  Gauteng: "gauteng",
  "KwaZulu-Natal": "kwazulu-natal",
  Limpopo: "limpopo",
  Mpumalanga: "mpumalanga",
  "North West": "north-west",
  "Northern Cape": "northern-cape",
  "Western Cape": "western-cape",
};

export function getProvinceSlug(province: string) {
  return provinceSlugs[province] ?? null;
}

export function getProvinceName(slug: string) {
  return (
    Object.entries(provinceSlugs).find(
      ([, provinceSlug]) => provinceSlug === slug
    )?.[0] ?? null
  );
}
