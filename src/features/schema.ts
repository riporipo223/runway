import { z } from "zod";

import { todayInJakarta } from "@/domain/dates";
import { parseRupiah } from "@/lib/format";

const MAX_AMOUNT = 1_000_000_000_000;

/** Typed rupiah text to a whole number. */
export const rupiah = ({ allowZero = false } = {}) =>
  z.string().transform((text, context) => {
    const amount = parseRupiah(text);
    if (amount === null || amount > MAX_AMOUNT || (!allowZero && amount === 0)) {
      context.addIssue({
        code: "custom",
        message: allowZero
          ? "Masukkan angka rupiah, contoh 1.500.000."
          : "Masukkan jumlah lebih dari nol, contoh 1.500.000.",
      });
      return z.NEVER;
    }
    return amount;
  });

export const date = z.iso.date("Masukkan tanggal yang valid.");

/** For money that has already moved. */
export const pastDate = date.refine((value) => value <= todayInJakarta(), {
  message: "Tanggal tidak boleh di masa depan.",
});

/** Empty form fields become null. */
export const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" ? null : value), schema.nullable());

export const requiredText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `Masukkan ${label}.`)
    .max(max, `Maksimal ${max} karakter.`);

export const uuid = z.guid("Pilih salah satu.");
