import type { GEO_STATUS } from "@/constants/user/geoStatus";

export interface CitySuggestionsResult {
  suggestions: string[];
  networkError: boolean;
}

export type GeoDetectStatus =
  | { ok: true; city: string }
  | {
      ok: false;
      reason:
        | typeof GEO_STATUS.DISABLED
        | typeof GEO_STATUS.NOT_SUPPORTED
        | typeof GEO_STATUS.NETWORK_ERROR;
    };
