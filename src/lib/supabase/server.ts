import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

import { getPublicEnv } from "@/lib/env";
import type { Database } from "@/types/database.types";

/** Acts as the signed-in user; Row Level Security applies. Create one per request. */
export async function createClient() {
  // Wait for a real request first. Supabase reads the clock to check token
  // expiry, which Cache Components rejects while prerendering. This also keeps
  // builds working without credentials.
  await connection();
  const cookieStore = await cookies();
  const env = getPublicEnv();

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Components cannot write cookies. The session refresh in
            // proxy.ts (Phase 2) covers this case.
          }
        },
      },
    },
  );
}
