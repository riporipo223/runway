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
