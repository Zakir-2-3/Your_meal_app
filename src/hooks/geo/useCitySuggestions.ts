import { useCallback, useEffect, useState } from "react";
import debounce from "lodash.debounce";
import { toast } from "react-toastify";

import { fetchCitySuggestions } from "@/utils/common/fetchCitySuggestions";

export const useCitySuggestions = (
  inputValue: string,
  hasUserTyped: boolean,
  networkErrorText: string,
) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestionsError, setSuggestionsError] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const resetSuggestions = useCallback(() => {
    setSuggestions([]);
    setSuggestionsError(false);
    setIsSearching(false);
  }, []);

  useEffect(() => {
    const trimmed = inputValue.trim();
    if (!trimmed || !hasUserTyped) {
      resetSuggestions();
      return;
    }

    setIsSearching(true);
    setSuggestionsError(false);

    const debouncedSearch = debounce(async () => {
      const { suggestions: foundCities, networkError } =
        await fetchCitySuggestions(trimmed);

      setIsSearching(false);
      setSuggestionsError(networkError);
      setSuggestions(foundCities);

      if (networkError) {
        toast.error(networkErrorText, { toastId: "geo-search-network-error" });
      }
    }, 400);

    debouncedSearch();
    return () => debouncedSearch.cancel();
  }, [inputValue, hasUserTyped, networkErrorText, resetSuggestions]);

  return {
    suggestions,
    suggestionsError,
    isSearching,
    resetSuggestions,
  };
};
