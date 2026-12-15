import { createClient } from "@supabase/supabase-js";

import { fetchWithRetry } from "./fetchWithRetry";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    global: {
      fetch: (url, options) => fetchWithRetry(url, options),
    },
  },
);
