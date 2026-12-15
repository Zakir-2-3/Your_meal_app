import type { KeyboardEvent, RefObject } from "react";

export interface UseGeoLocationReturn {
  inputVisible: boolean;
  inputValue: string;
  city: string;
  suggestions: string[];
  suggestionsError: boolean;
  isSearching: boolean;
  isDetecting: boolean;
  hasUserTyped: boolean;
  iconStatus: "error" | "success";
  initialized: boolean;
  wrapperRef: RefObject<HTMLDivElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  t: any;
  setInputValue: (val: string) => void;
  setHasUserTyped: (val: boolean) => void;
  handleGeoIconClick: () => Promise<void>;
  handleLabelClick: () => void;
  handleCloseInput: () => void;
  handleClearClick: () => void;
  handleSuggestionClick: (selectedCity: string) => void;
  handleKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  getDisplayCity: (cityName: string) => string;
  isGeoError: (cityName: string) => boolean;
}
