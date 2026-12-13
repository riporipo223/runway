import { describe, expect, it } from "vitest";

import { formatRupiah, parseRupiah } from "./format";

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

describe("parseRupiah", () => {
  it.each([
    ["1500000", 1_500_000],
    ["1.500.000", 1_500_000],
    [" Rp 1.500.000 ", 1_500_000],
    ["0", 0],
  ])("reads %j", (input, expected) => {
    expect(parseRupiah(input)).toBe(expected);
  });

  // "1.5" must not silently become 15.
  it.each(["", "-5", "1,5", "1.5", "1.50.000", "12abc", "99999999999999999999"])(
    "rejects %j",
    (input) => {
      expect(parseRupiah(input)).toBeNull();
    },
  );
});
