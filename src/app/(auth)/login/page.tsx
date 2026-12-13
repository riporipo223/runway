import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = { title: "Masuk - Runway" };

type SearchParams = PageProps<"/login">["searchParams"];

async function LoginFormWithParams({ params }: { params: SearchParams }) {
  const { next, error } = await params;

  return (
    <LoginForm
      next={typeof next === "string" ? next : undefined}
      notice={
        error === "confirm"
          ? "Tautan konfirmasi tidak berlaku. Coba masuk, atau daftar ulang."
          : undefined
      }
    />
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1>Masuk</h1>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Suspense fallback={<LoginForm />}>
          <LoginFormWithParams params={searchParams} />
        </Suspense>
        <p className="text-sm text-muted-foreground">
          Belum punya akun?{" "}
          <Link href="/register" className="text-foreground underline">
            Daftar
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
