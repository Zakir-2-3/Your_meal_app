import { GEO_STATUS } from "@/constants/user/geoStatus";

import type { GeoDetectStatus } from "@/types/utils/geo";

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";

export async function detectGeoCity(): Promise<GeoDetectStatus> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      return resolve({ ok: false, reason: GEO_STATUS.NOT_SUPPORTED });
    }

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        const url = new URL("/reverse", NOMINATIM_BASE);
        url.searchParams.set("lat", String(coords.latitude));
        url.searchParams.set("lon", String(coords.longitude));
        url.searchParams.set("format", "json");

        try {
          const res = await fetch(url.toString(), {
            signal: controller.signal,
          });
          clearTimeout(timeoutId);

          if (!res.ok) {
            return resolve({ ok: false, reason: GEO_STATUS.NETWORK_ERROR });
          }

          const data = await res.json();
          const cityName: string | undefined =
            data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            data.address?.state;

          if (!cityName) {
            return resolve({ ok: false, reason: GEO_STATUS.DISABLED });
          }

          resolve({ ok: true, city: cityName });
        } catch {
          clearTimeout(timeoutId);
          resolve({ ok: false, reason: GEO_STATUS.NETWORK_ERROR });
        }
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          resolve({ ok: false, reason: GEO_STATUS.DISABLED });
        } else {
          resolve({ ok: false, reason: GEO_STATUS.NETWORK_ERROR });
        }
      },
      { timeout: 10000, maximumAge: 60000 },
    );
  });
}
