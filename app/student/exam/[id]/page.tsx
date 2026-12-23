import { ExamRunnerView } from '@/components/student/exam-runner-view';

export default async function StudentExamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ExamRunnerView examId={id} />;
}
