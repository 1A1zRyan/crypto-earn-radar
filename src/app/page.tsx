import { EarnDashboard } from "@/components/EarnDashboard";
import { getAggregatedEarnData } from "@/lib/exchanges";
import { getTradFiCashData } from "@/lib/tradfi";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [earnResult, tradfiResult] = await Promise.allSettled([
    getAggregatedEarnData(false),
    getTradFiCashData(false),
  ]);

  const initialData =
    earnResult.status === "fulfilled" ? earnResult.value : null;
  const initialTradFi =
    tradfiResult.status === "fulfilled" ? tradfiResult.value : null;

  return (
    <EarnDashboard initialData={initialData} initialTradFi={initialTradFi} />
  );
}
