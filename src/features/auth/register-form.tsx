"use client";

import { useActionState } from "react";

import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";

import { register } from "./actions";

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, {});

  return (
    <form action={action} className="grid gap-4" noValidate>
      <Field
        name="fullName"
        label="Nama lengkap"
        autoComplete="name"
        defaultValue={state.values?.fullName}
        errors={state.fieldErrors?.fullName}
      />
      <Field
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        defaultValue={state.values?.email}
        errors={state.fieldErrors?.email}
      />
      <Field
        name="password"
        label="Kata sandi (minimal 8 karakter)"
        type="password"
        autoComplete="new-password"
        errors={state.fieldErrors?.password}
      />
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>
        {pending ? "Memproses…" : "Buat akun"}
      </Button>
    </form>
  );
}
