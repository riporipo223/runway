import type { Metadata } from "next";
import { Suspense } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { todayInJakarta } from "@/domain/dates";
import { ObligationList } from "@/features/obligations/obligation-list";
import { ProfileForm } from "@/features/profile/profile-form";
import { getProfile } from "@/features/profile/queries";
import { FinanceForm } from "@/features/settings/finance-form";
import { getFinanceSettings } from "@/features/settings/queries";
import { formatAmountInput } from "@/lib/format";

export const metadata: Metadata = { title: "Pengaturan - Runway" };

async function ProfileCard() {
  const profile = await getProfile();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profil</CardTitle>
        <CardDescription>{profile.email}</CardDescription>
      </CardHeader>
      <CardContent>
        <ProfileForm
          fullName={profile.full_name ?? ""}
          profession={profile.profession ?? ""}
        />
      </CardContent>
    </Card>
  );
}

async function FinanceCard() {
  const settings = await getFinanceSettings();
  const amount = (value: number | null) =>
    value === null ? "" : formatAmountInput(value);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Keuangan</CardTitle>
        <CardDescription>
          Saldo awal adalah uang Anda pada awal tanggal tersebut. Transaksi
          sebelum tanggal itu tidak mengubah saldo.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FinanceForm
          today={todayInJakarta()}
          initial={{
            openingBalance: amount(settings.opening_balance),
            openingBalanceDate: settings.opening_balance_date,
            estimatedPersonalExpense: amount(
              settings.estimated_monthly_personal_expense,
            ),
            estimatedBusinessExpense: amount(
              settings.estimated_monthly_business_expense,
            ),
            taxReservePercent: String(settings.tax_reserve_percent).replace(".", ","),
            plannedMonthlySavings: amount(settings.planned_monthly_savings),
            safetyMonths: String(settings.safety_months),
          }}
        />
      </CardContent>
    </Card>
  );
}

export default function SettingsPage() {
  return (
    <div className="grid max-w-lg gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Pengaturan</h1>
      <Suspense fallback={<p className="text-muted-foreground">Memuat profil…</p>}>
        <ProfileCard />
      </Suspense>
      <Suspense fallback={<p className="text-muted-foreground">Memuat keuangan…</p>}>
        <FinanceCard />
      </Suspense>
      <Suspense fallback={<p className="text-muted-foreground">Memuat kewajiban…</p>}>
        <ObligationList />
      </Suspense>
    </div>
  );
}
