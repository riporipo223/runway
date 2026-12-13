import { z } from "zod";

/** Empty input is stored as null. */
const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => value || null);

export const profileSchema = z.object({
  fullName: optionalText(120, "Nama maksimal 120 karakter."),
  profession: optionalText(80, "Profesi maksimal 80 karakter."),
});
