import "server-only";

import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import { getPublicEnv } from "@/lib/env";
import type { Database } from "@/types/database.types";

/**
 * Bypasses Row Level Security. Only for trusted server work such as verified
 * payment webhooks. Never use it to serve a user's own request.
 */
export function createAdminClient() {
  const secretKey = z.string().min(1).parse(process.env.SUPABASE_SECRET_KEY);

  return createClient<Database>(
    getPublicEnv().NEXT_PUBLIC_SUPABASE_URL,
    secretKey,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
