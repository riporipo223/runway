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
