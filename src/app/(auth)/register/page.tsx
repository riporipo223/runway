import type { Metadata } from "next";
import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RegisterForm } from "@/features/auth/register-form";

export const metadata: Metadata = { title: "Daftar - Runway" };

export default function RegisterPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1>Buat akun</h1>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <RegisterForm />
        <p className="text-sm text-muted-foreground">
          Sudah punya akun?{" "}
          <Link href="/login" className="text-foreground underline">
            Masuk
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
