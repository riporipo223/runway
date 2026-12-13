"use client";

import { useEffect, useRef, useState } from "react";

import { Field } from "@/components/field";
import { SelectField, useServerForm } from "@/components/form";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";

import { addPayment, receivePayment, saveProject } from "./actions";
import { paymentKinds, projectStatuses } from "./schema";

export function ProjectForm({
  id,
  initial,
}: {
  id: string | null;
  initial: {
    name: string;
    clientName: string;
    value: string;
    startDate: string;
    deadline: string;
    status: string;
  };
}) {
  const { state, pending, formProps } = useServerForm(
    saveProject.bind(null, id),
  );
  const errors = state.fieldErrors;

  return (
    <form {...formProps} className="grid gap-4 sm:grid-cols-2">
      <Field name="name" label="Nama proyek" defaultValue={initial.name} errors={errors?.name} />
      <Field name="clientName" label="Nama klien" defaultValue={initial.clientName} errors={errors?.clientName} />
      <Field name="value" label="Nilai proyek (Rp)" inputMode="numeric" placeholder="5.000.000" defaultValue={initial.value} errors={errors?.value} />
      {id === null && (
        <Field name="deposit" label="Uang muka / DP (opsional)" inputMode="numeric" errors={errors?.deposit} />
      )}
      <Field name="startDate" label="Tanggal mulai" type="date" defaultValue={initial.startDate} errors={errors?.startDate} />
      <Field name="deadline" label="Tenggat" type="date" defaultValue={initial.deadline} errors={errors?.deadline} />
      <SelectField name="status" label="Status" defaultValue={initial.status} errors={errors?.status}>
        {Object.entries(projectStatuses).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      <div className="grid gap-2 sm:col-span-2">
        <FormMessage state={state} />
        <Button type="submit" disabled={pending} className="justify-self-start">
          {pending ? "Menyimpan…" : "Simpan"}
        </Button>
      </div>
    </form>
  );
}

export function PaymentForm({ projectId }: { projectId: string }) {
  const { state, pending, formProps } = useServerForm(
    addPayment.bind(null, projectId),
  );
  const errors = state.fieldErrors;
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the fields after a saved payment.
  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form {...formProps} ref={formRef} className="grid gap-4 sm:grid-cols-2">
      <Field name="title" label="Nama termin" placeholder="Termin 1" defaultValue={state.values?.title} errors={errors?.title} />
      <SelectField name="kind" label="Jenis termin" defaultValue={state.values?.kind ?? "milestone"}>
        {Object.entries(paymentKinds).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      <Field name="amount" label="Jumlah (Rp)" inputMode="numeric" defaultValue={state.values?.amount} errors={errors?.amount} />
      <Field name="dueDate" label="Jatuh tempo (opsional)" type="date" defaultValue={state.values?.dueDate} errors={errors?.dueDate} />
      <div className="grid gap-2 sm:col-span-2">
        <FormMessage state={state} />
        <Button type="submit" variant="outline" disabled={pending} className="justify-self-start">
          Tambah termin
        </Button>
      </div>
    </form>
  );
}

export function ReceiveForm({
  paymentId,
  amount,
  today,
}: {
  paymentId: string;
  amount: string;
  today: string;
}) {
  const [open, setOpen] = useState(false);
  const { state, pending, formProps } = useServerForm(
    receivePayment.bind(null, paymentId),
  );

  if (!open) {
    return (
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        Tandai diterima
      </Button>
    );
  }

  return (
    <form {...formProps} className="grid w-full gap-3 sm:grid-cols-2">
      <Field name="amount" label="Jumlah diterima (Rp)" inputMode="numeric" defaultValue={amount} errors={state.fieldErrors?.amount} />
      <Field name="date" label="Tanggal diterima" type="date" max={today} defaultValue={today} errors={state.fieldErrors?.date} />
      <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
        <Button type="submit" size="sm" disabled={pending}>
          Catat pembayaran
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Batal
        </Button>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
