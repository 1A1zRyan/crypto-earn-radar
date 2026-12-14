import { EarnDashboard } from "@/components/EarnDashboard";
import { getAggregatedEarnData } from "@/lib/exchanges";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialData = null;
  try {
    initialData = await getAggregatedEarnData(false);
  } catch {
    initialData = null;
  }

  return <EarnDashboard initialData={initialData} />;
}
