import { createClient } from "@supabase/supabase-js";

import { fetchWithRetry } from "./fetchWithRetry";

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    global: {
      fetch: (url, options) => fetchWithRetry(url, options),
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  },
);
