// Regions the site can route a reader to. These are the countries that have their own
// storefront in lib/cf/geo-affiliate.js (STORES). tests/customize-regions.test.js fails
// if a code here has no storefront there, so the two lists cannot drift apart.
export const REGION_OPTIONS = [
  { code: "IN", name: "India" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "DE", name: "Germany" },
  { code: "BR", name: "Brazil" },
  { code: "JP", name: "Japan" },
];

export const DEFAULT_REGION = "IN";
