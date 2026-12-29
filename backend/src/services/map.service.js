// Open-Meteo geocoding: non-commercial academic use. No exact user location or personal data sent.
class MapService {
  constructor({ fetchImpl = globalThis.fetch, ttlMs = 3600000 } = {}) {
    this.fetchImpl = fetchImpl;
    this.ttlMs = ttlMs;
    this.cache = new Map();
  }
  async locate(city) {
    const key = city.trim().toLowerCase();
    const cached = this.cache.get(key);
    if (cached && cached.expires > Date.now()) return cached.result;
    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.search = new URLSearchParams({ name: city, count: "5", language: "en", format: "json" });
    try {
      const response = await this.fetchImpl(url.href, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw Error("Geocoding unavailable");
      const payload = await response.json();
      const result = { city, source: "Open-Meteo / GeoNames", locations: (payload.results || [])
        .filter(row => Number.isFinite(row.latitude) && Number.isFinite(row.longitude) && Math.abs(row.latitude) <= 90 && Math.abs(row.longitude) <= 180)
        .map(row => ({ name: row.name, country: row.country || "", latitude: row.latitude, longitude: row.longitude,
          mapUrl: "https://www.openstreetmap.org/?mlat=" + row.latitude + "&mlon=" + row.longitude + "#map=12/" + row.latitude + "/" + row.longitude })) };
      if (this.cache.size >= 500) this.cache.delete(this.cache.keys().next().value);
      this.cache.set(key, { result, expires: Date.now()+this.ttlMs });
      return result;
    } catch {
      throw Object.assign(new Error("Map service temporarily unavailable"), { status: 503 });
    }
  }
}
module.exports = MapService;
