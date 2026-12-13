"use client";

import { useEffect, useId, useRef } from "react";

import { Field } from "@/components/field";
import { SelectField, useServerForm } from "@/components/form";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";

import { saveObligation } from "./actions";
import { frequencies, scopes } from "./schema";

export function ObligationForm({
  id,
  initial,
}: {
  id: string | null;
  initial: {
    name: string;
    amount: string;
    scope: string;
    frequency: string;
    startDate: string;
    endDate: string;
  };
}) {
  const { state, pending, formProps } = useServerForm(
    saveObligation.bind(null, id),
  );
  const formRef = useRef<HTMLFormElement>(null);
  // Several of these forms share the page, so element ids need a prefix.
  const prefix = useId();
  const errors = state.fieldErrors;

  // Clear the add form after a save.
  useEffect(() => {
    if (id === null && state.success) formRef.current?.reset();
  }, [id, state]);

  return (
    <form {...formProps} ref={formRef} className="grid gap-4 sm:grid-cols-2">
      <Field id={`${prefix}name`} name="name" label="Nama kewajiban" placeholder="Sewa studio" defaultValue={initial.name} errors={errors?.name} />
      <Field id={`${prefix}amount`} name="amount" label="Jumlah (Rp)" inputMode="numeric" defaultValue={initial.amount} errors={errors?.amount} />
      <SelectField id={`${prefix}scope`} name="scope" label="Untuk" defaultValue={initial.scope}>
        {Object.entries(scopes).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      <SelectField id={`${prefix}frequency`} name="frequency" label="Frekuensi" defaultValue={initial.frequency}>
        {Object.entries(frequencies).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      <Field id={`${prefix}startDate`} name="startDate" label="Mulai" type="date" defaultValue={initial.startDate} errors={errors?.startDate} />
      <Field id={`${prefix}endDate`} name="endDate" label="Berakhir (opsional)" type="date" defaultValue={initial.endDate} errors={errors?.endDate} />
      <div className="grid gap-2 sm:col-span-2">
        <FormMessage state={state} />
        <Button type="submit" variant="outline" disabled={pending} className="justify-self-start">
          {id === null ? "Tambah kewajiban" : "Simpan perubahan"}
        </Button>
      </div>
    </form>
  );
}
