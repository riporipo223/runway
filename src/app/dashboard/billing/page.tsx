import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/page-header";
import { PageSkeleton } from "@/components/page-skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { features, planFeatures, type Plan } from "@/domain/entitlements";
import { getSubscription } from "@/features/billing/queries";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Langganan - Runway" };

const plans: Record<Plan, { name: string; description: string }> = {
  free: { name: "Free", description: "Saat ini semua fitur tersedia." },
  pro: { name: "Pro", description: "Belum bisa dibeli." },
};

async function Plans() {
  const { plan, currentPeriodEnd } = await getSubscription();

  return (
    <>
      <p className="text-sm">
        Paket Anda: <strong>{plans[plan].name}</strong>
        {plan === "pro" &&
          currentPeriodEnd &&
          `, berlaku sampai ${formatDate(currentPeriodEnd.slice(0, 10))}`}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {(Object.keys(plans) as Plan[]).map((key) => (
          <Card key={key}>
            <CardHeader>
              <CardTitle>{plans[key].name}</CardTitle>
              <CardDescription>{plans[key].description}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-1 text-sm">
                {planFeatures[key].map((feature) => (
                  <li key={feature}>{features[feature]}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        Pembayaran belum dibuka, jadi tidak ada yang perlu Anda bayar.
      </p>
    </>
  );
}

export default function BillingPage() {
  return (
    <div className="grid grid-cols-1 gap-4">
      <PageHeader title="Langganan" />
      <Suspense fallback={<PageSkeleton />}>
        <Plans />
      </Suspense>
    </div>
  );
}
