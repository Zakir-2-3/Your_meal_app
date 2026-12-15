import type { CitySuggestionsResult } from "@/types/utils/geo";

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";

export const fetchCitySuggestions = async (
  query: string,
): Promise<CitySuggestionsResult> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  const url = new URL("/search", NOMINATIM_BASE);
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "5");

  try {
    const res = await fetch(url.toString(), { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return { suggestions: [], networkError: true };
    }

    const data: Array<{ display_name?: string }> = await res.json();

    const cities = data
      .map((item) => item.display_name?.split(",")[0]?.trim())
      .filter((name): name is string => Boolean(name));

    return {
      suggestions: [...new Set(cities)],
      networkError: false,
    };
  } catch {
    clearTimeout(timeoutId);
    return { suggestions: [], networkError: true };
  }
};
