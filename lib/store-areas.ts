// Client-safe copy of the area list (store.ts uses fs, so the browser can't import it).
export const AREAS: Record<string, { ward: string; lat: number; lng: number }> = {
  "Market back lane": { ward: "Ward A", lat: 17.5376, lng: 78.3846 }, "Bus stop": { ward: "Ward B", lat: 17.5412, lng: 78.388 }, "College gate": { ward: "Ward C", lat: 17.5395, lng: 78.382 },
};
