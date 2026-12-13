"use client";

import { useState } from "react";

import { Field } from "@/components/field";
import { SelectField, useServerForm } from "@/components/form";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";

import { saveTransaction } from "./actions";

export type TransactionType = "income" | "expense";

export function TransactionForm({
  id,
  categories,
  projects,
  obligations,
  initial,
  today,
  linkedToPayment = false,
}: {
  id: string | null;
  categories: { id: string; name: string; type: TransactionType }[];
  projects: { id: string; name: string }[];
  obligations: { id: string; name: string }[];
  initial: {
    type: TransactionType;
    amount: string;
    date: string;
    categoryId: string;
    projectId: string;
    obligationId: string;
    description: string;
  };
  today: string;
  linkedToPayment?: boolean;
}) {
  const { state, pending, formProps } = useServerForm(
    saveTransaction.bind(null, id),
  );
  const [type, setType] = useState<TransactionType>(initial.type);
  const errors = state.fieldErrors;

  return (
    <form {...formProps} className="grid gap-4">
      <SelectField
        name="type"
        label="Jenis"
        value={type}
        disabled={linkedToPayment}
        onChange={(event) => setType(event.target.value as TransactionType)}
      >
        <option value="income">Pemasukan</option>
        <option value="expense">Pengeluaran</option>
      </SelectField>
      <Field
        name="amount"
        label="Jumlah (Rp)"
        inputMode="numeric"
        placeholder="1.500.000"
        defaultValue={initial.amount}
        errors={errors?.amount}
      />
      <Field
        name="date"
        label="Tanggal"
        type="date"
        max={today}
        defaultValue={initial.date}
        errors={errors?.date}
      />
      <SelectField
        // Remounts so the choice resets when the type changes.
        key={type}
        name="categoryId"
        label="Kategori"
        defaultValue={initial.categoryId}
        errors={errors?.categoryId}
      >
        <option value="">Pilih kategori</option>
        {categories
          .filter((c) => c.type === type)
          .map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
      </SelectField>
      <SelectField
        name="projectId"
        label="Proyek (opsional)"
        defaultValue={initial.projectId}
        disabled={linkedToPayment}
        errors={errors?.projectId}
      >
        <option value="">Tanpa proyek</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </SelectField>
      {type === "expense" && obligations.length > 0 && (
        <SelectField
          name="obligationId"
          label="Bayar kewajiban rutin (opsional)"
          defaultValue={initial.obligationId}
          errors={errors?.obligationId}
        >
          <option value="">Bukan kewajiban rutin</option>
          {obligations.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </SelectField>
      )}
      {linkedToPayment && (
        <>
          {/* Disabled controls are not submitted. */}
          <input type="hidden" name="type" value={initial.type} />
          <input type="hidden" name="projectId" value={initial.projectId} />
          <p className="text-sm text-muted-foreground">
            Transaksi ini adalah pembayaran termin proyek, jadi jenis dan
            proyeknya tidak bisa diubah.
          </p>
        </>
      )}
      <Field
        name="description"
        label="Deskripsi (opsional)"
        maxLength={500}
        defaultValue={initial.description}
        errors={errors?.description}
      />
      <FormMessage state={state} />
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? "Menyimpan…" : "Simpan"}
      </Button>
    </form>
  );
}
