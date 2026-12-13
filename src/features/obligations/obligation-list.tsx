import { ConfirmAction } from "@/components/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { todayInJakarta } from "@/domain/dates";
import { requireUser } from "@/features/auth/session";
import { formatAmountInput, formatRupiah } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

import { deleteObligation } from "./actions";
import { ObligationForm } from "./obligation-form";
import { frequencies, scopes } from "./schema";

export async function ObligationList() {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("recurring_obligations")
    .select("*")
    .order("name");
  if (error) throw new Error(`obligations query failed: ${error.code}`);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kewajiban rutin</CardTitle>
        <CardDescription>
          Sewa, cicilan, atau langganan. Saat mencatat pembayarannya, pilih
          kewajiban ini di transaksi agar tidak dihitung dua kali.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        {data.length > 0 && (
          <ul className="divide-y">
            {data.map((o) => (
              <li key={o.id} className="py-3">
                <details>
                  <summary className="cursor-pointer text-sm">
                    <span className="font-medium">{o.name}</span>{" "}
                    <span className="text-muted-foreground">
                      {formatRupiah(o.amount)} · {frequencies[o.frequency]} ·{" "}
                      {scopes[o.scope]}
                    </span>
                  </summary>
                  <div className="grid gap-3 pt-4">
                    <ObligationForm
                      id={o.id}
                      initial={{
                        name: o.name,
                        amount: formatAmountInput(o.amount),
                        scope: o.scope,
                        frequency: o.frequency,
                        startDate: o.start_date,
                        endDate: o.end_date ?? "",
                      }}
                    />
                    <div>
                      <ConfirmAction
                        action={deleteObligation.bind(null, o.id)}
                        label="Hapus kewajiban"
                        warning="Transaksi pembayarannya tetap ada."
                      />
                    </div>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
        <ObligationForm
          id={null}
          initial={{
            name: "",
            amount: "",
            scope: "personal",
            frequency: "monthly",
            startDate: todayInJakarta(),
            endDate: "",
          }}
        />
      </CardContent>
    </Card>
  );
}
