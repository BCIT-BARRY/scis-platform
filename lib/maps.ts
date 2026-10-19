export const geocodingKey = process.env.GOOGLE_MAPS_API_KEY;

export async function geocodeCity(city: string) {
  if (!geocodingKey) return null;
  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
  url.searchParams.set("address", city);
  url.searchParams.set("region", "ca");
  url.searchParams.set("key", geocodingKey);
  try {
    const response = await fetch(url, { cache: "no-store" });
    const data = (await response.json()) as {
      results?: { geometry: { location: { lat: number; lng: number } } }[];
    };
    const location = data.results?.[0]?.geometry.location;
    return location ? { lat: location.lat, lng: location.lng } : null;
  } catch (error) {
    console.error("[maps] geocoding failed", error);
    return null;
  }
}
