import { AnalyticsView } from '@/components/lecturer/analytics-view';

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string }>;
}) {
  const sp = await searchParams;
  return <AnalyticsView initialExamId={sp.exam} />;
}
