import { ExamEditorView } from '@/components/lecturer/exam-editor-view';

export default async function ExamEditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const initialQuestion = sp.q ? Number(sp.q) : undefined;
  return (
    <ExamEditorView
      examId={id}
      initialQuestion={Number.isFinite(initialQuestion) ? initialQuestion : undefined}
    />
  );
}
