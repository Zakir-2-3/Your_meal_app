import { useEffect, useState } from "react";

import type { CurrencyCode } from "@/types/components/common/currency";

const CACHE_KEY = "exchange_rate_rub_usd";
const CACHE_TTL_MINUTES = 1440; // 24 часа

export const useExchangeRate = (currency: CurrencyCode = "rub") => {
  const [state, setState] = useState<{
    rate: number | null;
    loading: boolean;
    error: string | null;
  }>({
    rate: null,
    loading: currency === "usd",
    error: null,
  });

  useEffect(() => {
    if (currency === "rub") {
      setState({ rate: null, loading: false, error: null });
      return;
    }

    let mounted = true;
    const cached = localStorage.getItem(CACHE_KEY);

    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        const ageMinutes = (Date.now() - parsed.ts) / 1000 / 60;
        if (ageMinutes < CACHE_TTL_MINUTES && parsed.rate) {
          setState({ rate: parsed.rate, loading: false, error: null });
          return;
        }
      } catch {
        // Игнорируем повреждённый JSON в localStorage и запрашиваем свежий курс
      }
    }

    setState((prev) => ({ ...prev, loading: true }));

    const fetchRate = async () => {
      try {
        const res = await fetch("https://open.er-api.com/v6/latest/USD");
        if (!res.ok) throw new Error(`API error: ${res.status}`);

        const json = await res.json();
        const rubPerUsd = json?.rates?.RUB;

        if (!rubPerUsd || typeof rubPerUsd !== "number") {
          throw new Error("Invalid data from exchange API");
        }

        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ rate: rubPerUsd, ts: Date.now() }),
        );

        if (mounted) {
          setState({ rate: rubPerUsd, loading: false, error: null });
        }
      } catch (err) {
        console.error("Error receiving exchange rate:", err);
        if (mounted) {
          setState({
            rate: null,
            loading: false,
            error: "API not available",
          });
        }
      }
    };

    fetchRate();

    return () => {
      mounted = false;
    };
  }, [currency]);

  return state;
};
