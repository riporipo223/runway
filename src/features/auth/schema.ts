import { z } from "zod";

const email = z.string().trim().pipe(z.email("Masukkan alamat email yang valid."));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Masukkan kata sandi."),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Masukkan nama Anda.")
    .max(120, "Nama maksimal 120 karakter."),
  email,
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72, "Kata sandi maksimal 72 karakter."),
});
