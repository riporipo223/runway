const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

/** Formats whole rupiah, e.g. 1500000 as "Rp 1.500.000". */
export function formatRupiah(amount: number): string {
  return rupiah.format(amount);
}

const compact = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Short form for chart axes, e.g. 1500000 as "1,5 jt". */
export function formatCompact(amount: number): string {
  return compact.format(amount);
}

/** "2026-04" as "Apr 2026". */
export function formatMonth(month: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
}

const grouped = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** Value for an amount input, e.g. 1500000 as "1.500.000". */
export function formatAmountInput(amount: number): string {
  return grouped.format(amount);
}

/** "2026-04-09" as "9 Apr 2026". */
export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/**
 * Reads typed rupiah such as "1500000", "1.500.000" or "Rp 1.500.000".
 * Returns null for anything else, including decimals and negative numbers.
 */
export function parseRupiah(input: string): number | null {
  const text = input.trim().replace(/^rp\.?\s*/i, "");
  if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(text)) return null;

  const amount = Number(text.replaceAll(".", ""));
  return Number.isSafeInteger(amount) ? amount : null;
}
