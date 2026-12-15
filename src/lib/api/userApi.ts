import { fetchWithRetry } from "@/lib/supabase/fetchWithRetry";

import { PostJsonOptions, UpdateUserPayload } from "@/types/lib/user-api";

const postJson = (url: string, payload: unknown, options?: PostJsonOptions) => {
  return fetchWithRetry(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: options?.keepalive,
    },
    options?.retries,
  );
};

export const loadUserRequest = (email: string) => {
  return postJson("/api/user/load", { email });
};

export const updateUserRequest = (
  payload: UpdateUserPayload,
  options?: PostJsonOptions,
) => {
  return postJson("/api/user/update", payload, options);
};

export const syncUserMetaRequest = (email: string) => {
  return postJson("/api/user/sync", { email });
};

export const checkUserUpdatesRequest = (
  email: string,
  newName: string,
  newPassword: string,
) => {
  return postJson("/api/user/check-updates", { email, newName, newPassword });
};
