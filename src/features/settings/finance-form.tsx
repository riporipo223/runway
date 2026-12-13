"use client";

import { Field } from "@/components/field";
import { useServerForm } from "@/components/form";
import { FormMessage } from "@/components/form-message";
import { Button } from "@/components/ui/button";

import { updateFinanceSettings } from "./actions";

export function FinanceForm({
  initial,
  today,
}: {
  initial: {
    openingBalance: string;
    openingBalanceDate: string;
    estimatedPersonalExpense: string;
    estimatedBusinessExpense: string;
  };
  today: string;
}) {
  const { state, pending, formProps } = useServerForm(updateFinanceSettings);
  const errors = state.fieldErrors;

  return (
    <form {...formProps} className="grid gap-4">
      <Field name="openingBalance" label="Saldo awal (Rp)" inputMode="numeric" defaultValue={initial.openingBalance} errors={errors?.openingBalance} />
      <Field name="openingBalanceDate" label="Tanggal saldo awal" type="date" max={today} defaultValue={initial.openingBalanceDate} errors={errors?.openingBalanceDate} />
      <Field name="estimatedPersonalExpense" label="Perkiraan pengeluaran pribadi per bulan (opsional)" inputMode="numeric" defaultValue={initial.estimatedPersonalExpense} errors={errors?.estimatedPersonalExpense} />
      <Field name="estimatedBusinessExpense" label="Perkiraan pengeluaran bisnis per bulan (opsional)" inputMode="numeric" defaultValue={initial.estimatedBusinessExpense} errors={errors?.estimatedBusinessExpense} />
      <p className="text-xs text-muted-foreground">
        Perkiraan dipakai untuk runway selama riwayat transaksi belum mencapai
        satu bulan penuh.
      </p>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? "Menyimpan…" : "Simpan"}
      </Button>
    </form>
  );
}
