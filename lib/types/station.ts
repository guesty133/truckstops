
export type Station = {
  id: number;
  name: string;
  slug: string | null;
  description: string | null;
  brand: string | null;

  // New country structure
  country: string | null;
  admin_region: string | null;

  // Legacy fields retained for existing pages
  region: string | null;
  province: string | null;

  city: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  hours: string | null;
  open_24_7: boolean | null;

  truck_stop: boolean | null;
  fuel: boolean | null;
  diesel: boolean | null;
  parking: boolean | null;
  secure_parking: boolean | null;
  showers: boolean | null;
  toilets: boolean | null;
  restaurant: boolean | null;
  food: boolean | null;
  shop: boolean | null;
  laundry: boolean | null;
  games_room: boolean | null;
  wifi: boolean | null;
  atm: boolean | null;
  workshop: boolean | null;
  tyres: boolean | null;
  fence: boolean | null;
  truck_wash: boolean | null;
  overnight_parking: boolean | null;

  bays: string | null;
  tariff: string | null;
  services: string | null;

  keyfleet_diesel_500ppm: boolean | null;
  keyfleet_diesel_50ppm: boolean | null;
  keyfleet_oil: boolean | null;
  keyfleet_wash_bay: boolean | null;
  keyfleet_overnight_stop: boolean | null;
  keyfleet_shop: boolean | null;
  keyfleet_canteen: boolean | null;
  keyfleet_showers: boolean | null;
  keyfleet_tyre_bay: boolean | null;
  keyfleet_laundromat: boolean | null;
  keyfleet_internet_cafe: boolean | null;
  keyfleet_speed_point: boolean | null;
  keyfleet_fuelzone: boolean | null;

  site_type: string | null;
};
