"use client";

import { useActionState } from "react";

import { Field } from "@/components/field";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";

import { updateProfile } from "./actions";

export function ProfileForm({
  fullName,
  profession,
}: {
  fullName: string;
  profession: string;
}) {
  const [state, action, pending] = useActionState(updateProfile, {});

  return (
    <form action={action} className="grid gap-4" noValidate>
      <Field
        name="fullName"
        label="Nama lengkap"
        autoComplete="name"
        defaultValue={state.values?.fullName ?? fullName}
        errors={state.fieldErrors?.fullName}
      />
      <Field
        name="profession"
        label="Profesi"
        placeholder="Contoh: UI/UX Designer"
        defaultValue={state.values?.profession ?? profession}
        errors={state.fieldErrors?.profession}
      />
      <FormMessage state={state} />
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? "Menyimpan…" : "Simpan"}
      </Button>
    </form>
  );
}
