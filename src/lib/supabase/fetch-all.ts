import type { PostgrestError } from "@supabase/supabase-js";

// Matches max_rows in supabase/config.jsonc and the hosted default.
const PAGE_SIZE = 1000;

/**
 * Reads every page of a query. A truncated list would silently give wrong
 * totals. The query needs a unique order so pages do not overlap.
 */
export async function fetchAll<Row>(
  name: string,
  page: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: Row[] | null; error: PostgrestError | null }>,
): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await page(from, from + PAGE_SIZE - 1);
    if (error || !data) {
      throw new Error(`${name} query failed: ${error?.code}`);
    }
    rows.push(...data);
    if (data.length < PAGE_SIZE) return rows;
  }
}
