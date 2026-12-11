import { describe, expect, it } from "vitest";

import { formatRupiah } from "./format";

// Intl puts a non-breaking space after "Rp".
const plain = (value: string) => value.replace(/ /g, " ");

describe("formatRupiah", () => {
  it("uses Indonesian grouping without decimals", () => {
    expect(plain(formatRupiah(1_500_000))).toBe("Rp 1.500.000");
  });

  it("keeps the sign of negative amounts", () => {
    expect(plain(formatRupiah(-250_000))).toBe("-Rp 250.000");
  });
});
