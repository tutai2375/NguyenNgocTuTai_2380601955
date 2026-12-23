'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowUpDown,
  CheckCircle2,
  FileEdit,
  Lightbulb,
  Pencil,
  Send,
  Shuffle,
} from 'lucide-react';
import { useApp } from '@/components/providers/app-provider';
import type { AnswerOptionKey, ExamPart, PassageGroup, Question } from '@/lib/types';
import { cn } from '@/lib/utils';

type FilterTab = 'all' | ExamPart;

interface ExamEditorViewProps {
  examId: string;
  initialQuestion?: number;
}

export function ExamEditorView({ examId, initialQuestion }: ExamEditorViewProps) {
  const { getExamById, updateQuestion, updatePassage, setExamStatus } = useApp();
  const exam = getExamById(examId);

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [selectedQ, setSelectedQ] = useState<number>(initialQuestion ?? 101);
  const [editingQ, setEditingQ] = useState<number | null>(null);
  const [editingPassageId, setEditingPassageId] = useState<string | null>(null);
  const [draftPassageText, setDraftPassageText] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const part5Questions = useMemo(
    () => (exam?.questions ?? []).filter((q) => q.part === 5),
    [exam]
  );
  const part6Questions = useMemo(
    () => (exam?.questions ?? []).filter((q) => q.part === 6),
    [exam]
  );
  const part7Questions = useMemo(
    () => (exam?.questions ?? []).filter((q) => q.part === 7),
    [exam]
  );

  const visiblePart5 = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 5) return [];
    // Show Q101 prominently plus selected Q if in part 5; keep view snappy with all 30 toggleable
    return part5Questions.slice(0, activeTab === 5 ? 30 : 3);
  }, [activeTab, part5Questions]);

  const visiblePassages = useMemo(() => {
    if (!exam) return [];
    if (activeTab === 5) return [];
    if (activeTab === 6) return exam.passages.filter((p) => p.part === 6);
    if (activeTab === 7) return exam.passages.filter((p) => p.part === 7);
    return exam.passages.filter((p) => p.id === 'p6-131-134' || p.id === 'p7-179-185');
  }, [activeTab, exam]);

  if (!exam) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <div className="bg-surface border border-outline-variant rounded-xl p-8 text-center max-w-md">
          <h1 className="text-[20px] font-bold text-on-surface">
            Không tìm thấy đề thi
          </h1>
          <p className="text-[14px] text-on-surface-variant mt-2">
            Đề thi có thể đã bị xóa hoặc đường dẫn không hợp lệ.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-[14px] font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại danh sách đề</span>
          </Link>
        </div>
      </div>
    );
  }

  const jumpToQuestion = (qNum: number) => {
    setSelectedQ(qNum);
    const targetPart: ExamPart = qNum <= 130 ? 5 : qNum <= 146 ? 6 : 7;
    if (activeTab !== 'all' && activeTab !== targetPart) {
      setActiveTab(targetPart);
    }
    window.setTimeout(() => {
      const q = exam.questions.find((item) => item.number === qNum);
      const elId = q?.passageId ? `passage-${q.passageId}` : `q${qNum}`;
      const el = document.getElementById(elId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleSavePassage = (passage: PassageGroup) => {
    const paragraphs = draftPassageText
      .split(/\n\s*\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (paragraphs.length > 0) {
      updatePassage(exam.id, { ...passage, paragraphs });
      showToast(`Đã cập nhật nội dung bài đọc "${passage.title}".`);
    }
    setEditingPassageId(null);
  };

  const handleQuestionFieldChange = (
    q: Question,
    patch: Partial<Question>
  ) => {
    updateQuestion(exam.id, { ...q, ...patch });
  };

  const handleOptionChange = (q: Question, key: AnswerOptionKey, text: string) => {
    updateQuestion(exam.id, {
      ...q,
      options: q.options.map((opt) => (opt.key === key ? { ...opt, text } : opt)),
    });
  };

  const renderHighlightedPassage = (paragraph: string) => {
    const parts = paragraph.split(/(\[\d{3}\])/g);
    return parts.map((segment, idx) => {
      if (/^\[\d{3}\]$/.test(segment)) {
        return (
          <span
            key={idx}
            className="inline-flex items-center px-2 py-0.5 mx-0.5 rounded-md bg-interactive-container text-on-interactive-container font-mono text-[12px] font-semibold"
          >
            {segment}
          </span>
        );
      }
      return <React.Fragment key={idx}>{segment}</React.Fragment>;
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      {/* Sticky Toolbar Header */}
      <header className="sticky top-0 z-30 min-h-16 bg-surface border-b border-outline-variant px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-outline-variant bg-surface text-on-surface hover:bg-surface-variant text-[13px] font-semibold shrink-0 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Quay lại</span>
          </Link>
          <div className="min-w-0">
            <h1 className="text-[16px] sm:text-[18px] font-semibold text-on-surface truncate">
              {exam.title}
            </h1>
          </div>
        </div>

        {/* Part Filter Tabs */}
        <nav
          className="flex items-center gap-1 bg-background p-1 rounded-xl border border-outline-variant overflow-x-auto"
          aria-label="Lọc theo phần thi"
        >
          {(
            [
              { id: 'all', label: `Tất cả (${exam.totalQuestions})` },
              { id: 5, label: `Part 5 (${part5Questions.length})` },
              { id: 6, label: `Part 6 (${part6Questions.length})` },
              { id: 7, label: `Part 7 (${part7Questions.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={String(tab.id)}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0',
                activeTab === tab.id
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Save & Publish actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setEditingQ(null);
              showToast('Đã lưu toàn bộ thay đổi vào CSDL cục bộ.');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-surface border border-outline-variant text-on-surface hover:bg-surface-variant text-[13px] font-semibold whitespace-nowrap transition-colors"
          >
            <span>Lưu thay đổi</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setExamStatus(exam.id, 'published');
              showToast(`Đã xuất bản "${exam.title}" lên Cổng Sinh viên.`);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-success text-on-success hover:opacity-95 text-[13px] font-semibold shadow-xs whitespace-nowrap transition-opacity"
          >
            <Send className="w-4 h-4" />
            <span>
              {exam.status === 'published' ? 'Đã xuất bản' : 'Xuất bản đề thi'}
            </span>
          </button>
        </div>
      </header>

      {/* Main split layout */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Left navigator grid 101-200 */}
        <aside className="hidden lg:flex w-72 shrink-0 bg-surface border-r border-outline-variant p-5 flex-col gap-5 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
          <div>
            <h2 className="text-[14px] font-semibold text-on-surface">
              Điều hướng nhanh (101–200)
            </h2>
            <p className="text-[12px] text-on-surface-variant mt-0.5">
              Nhấp vào số câu để rà soát nội dung.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Part 5 (101–130)
            </span>
            <div className="grid grid-cols-5 gap-1.5 tabular-nums">
              {part5Questions.map((q) => (
                <button
                  key={q.number}
                  type="button"
                  onClick={() => jumpToQuestion(q.number)}
                  className={cn(
                    'h-8 rounded-md text-[12px] font-semibold flex items-center justify-center transition-colors',
                    selectedQ === q.number
                      ? 'bg-interactive text-on-interactive'
                      : 'bg-surface-variant text-on-surface hover:bg-primary-container'
                  )}
                >
                  {q.number}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Part 6 (131–146)
            </span>
            <div className="grid grid-cols-5 gap-1.5 tabular-nums">
              {part6Questions.map((q) => (
                <button
                  key={q.number}
                  type="button"
                  onClick={() => jumpToQuestion(q.number)}
                  className={cn(
                    'h-8 rounded-md text-[12px] font-semibold flex items-center justify-center transition-colors',
                    selectedQ === q.number
                      ? 'bg-interactive text-on-interactive'
                      : q.number >= 131 && q.number <= 134
                        ? 'bg-primary-container text-on-primary-container border border-interactive/40'
                        : 'bg-surface-variant text-on-surface hover:bg-primary-container'
                  )}
                >
                  {q.number}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-on-surface-variant">
              Part 7 (147–200)
            </span>
            <div className="grid grid-cols-5 gap-1.5 tabular-nums">
              {part7Questions.map((q) => (
                <button
                  key={q.number}
                  type="button"
                  onClick={() => jumpToQuestion(q.number)}
                  className={cn(
                    'h-8 rounded-md text-[12px] font-semibold flex items-center justify-center transition-colors',
                    selectedQ === q.number
                      ? 'bg-interactive text-on-interactive'
                      : 'bg-surface-variant text-on-surface hover:bg-primary-container'
                  )}
                >
                  {q.number}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right main question & passage editor */}
        <main className="flex-1 p-4 sm:p-8 flex flex-col gap-6 min-w-0">
          {toast && (
            <div
              role="status"
              className="rounded-xl bg-success-container border border-success/40 px-4 py-3 text-[13px] font-medium text-on-success-container flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {/* Level 1: Part 5 Independent Questions */}
          {visiblePart5.map((q) => {
            const isEditing = editingQ === q.number;
            return (
              <article
                key={q.number}
                id={`q${q.number}`}
                className="bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col gap-5"
              >
                <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <h2 className="text-[18px] font-semibold text-on-surface tabular-nums">
                      Câu {q.number} · Part 5 (Câu hỏi độc lập)
                    </h2>
                    <div className="flex items-center gap-3 text-[12px] font-medium text-on-primary-container">
                      {q.shuffleQuestion && (
                        <span className="inline-flex items-center gap-1">
                          <Shuffle className="w-3.5 h-3.5" />
                          Hoán vị câu hỏi
                        </span>
                      )}
                      {q.shuffleAnswer && (
                        <span className="inline-flex items-center gap-1">
                          <ArrowUpDown className="w-3.5 h-3.5" />
                          Hoán vị đáp án
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (isEditing) {
                        setEditingQ(null);
                        showToast(`Đã lưu chỉnh sửa Câu ${q.number}.`);
                      } else {
                        setEditingQ(q.number);
                      }
                    }}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-[12px] font-semibold transition-colors',
                      isEditing
                        ? 'bg-primary text-on-primary border-primary'
                        : 'border-outline-variant bg-surface text-on-surface hover:bg-surface-variant'
                    )}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>{isEditing ? 'Hoàn tất' : 'Chỉnh sửa'}</span>
                  </button>
                </header>

                {/* Question prompt input */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor={`input-q-${q.number}`}
                    className="text-[12px] font-medium text-on-surface-variant"
                  >
                    Nội dung câu hỏi (Tiếng Anh học thuật)
                  </label>
                  <input
                    id={`input-q-${q.number}`}
                    type="text"
                    value={q.prompt}
                    onChange={(e) =>
                      handleQuestionFieldChange(q, { prompt: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-background text-on-surface text-[16px] focus:outline-none focus:border-interactive focus:ring-2 focus:ring-interactive/20"
                  />
                </div>

                {/* 4 options */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {q.options.map((opt) => {
                    const isCorrect = opt.key === q.correctAnswer;
                    return (
                      <div
                        key={opt.key}
                        className={cn(
                          'flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-colors',
                          isCorrect
                            ? 'border-success bg-success-container'
                            : 'border-outline-variant bg-surface'
                        )}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              handleQuestionFieldChange(q, {
                                correctAnswer: opt.key,
                              });
                              showToast(
                                `Đã đặt đáp án đúng Câu ${q.number} là (${opt.key}).`
                              );
                            }}
                            title="Chọn làm đáp án đúng"
                            className={cn(
                              'w-7 h-7 rounded-full text-[13px] font-semibold flex items-center justify-center shrink-0 transition-colors',
                              isCorrect
                                ? 'bg-success text-on-success'
                                : 'bg-surface-variant text-on-surface-variant hover:bg-primary-container hover:text-primary'
                            )}
                          >
                            {opt.key}
                          </button>
                          {isEditing ? (
                            <input
                              type="text"
                              value={opt.text}
                              onChange={(e) =>
                                handleOptionChange(q, opt.key, e.target.value)
                              }
                              className="flex-1 min-w-0 bg-surface border border-outline-variant rounded-md px-2 py-1 text-[14px] text-on-surface focus:outline-none focus:border-interactive"
                            />
                          ) : (
                            <span
                              className={cn(
                                'text-[14px] truncate',
                                isCorrect
                                  ? 'text-on-success-container font-semibold'
                                  : 'text-on-surface'
                              )}
                            >
                              {opt.text}
                            </span>
                          )}
                        </div>
                        {isCorrect && (
                          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-on-success-container shrink-0 whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Đáp án đúng
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation hint */}
                <details
                  open={q.number === 101}
                  className="rounded-xl bg-interactive-container border border-interactive/25 p-4"
                >
                  <summary className="cursor-pointer text-[14px] font-semibold text-on-interactive-container flex items-center gap-2 list-none">
                    <Lightbulb className="w-4 h-4 shrink-0" />
                    <span>Gợi ý / Giải thích đáp án</span>
                  </summary>
                  {isEditing ? (
                    <textarea
                      value={q.hint}
                      onChange={(e) =>
                        handleQuestionFieldChange(q, { hint: e.target.value })
                      }
                      rows={2}
                      className="mt-3 w-full rounded-lg border border-outline-variant bg-surface p-3 text-[14px] text-on-surface focus:outline-none focus:border-interactive"
                    />
                  ) : (
                    <p className="text-[14px] text-on-surface mt-2 leading-relaxed">
                      {q.hint}
                    </p>
                  )}
                </details>
              </article>
            );
          })}

          {activeTab === 'all' && part5Questions.length > 3 && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setActiveTab(5)}
                className="px-4 py-2 rounded-xl border border-outline-variant bg-surface text-on-surface hover:bg-surface-variant text-[13px] font-semibold transition-colors"
              >
                Hiển thị toàn bộ {part5Questions.length} câu Part 5
              </button>
            </div>
          )}

          {/* Level 2: Part 6 & 7 Passages with split view */}
          {visiblePassages.map((passage) => {
            const dependentQuestions = exam.questions.filter(
              (q) =>
                q.number >= passage.questionRange[0] &&
                q.number <= passage.questionRange[1]
            );
            const isEditingPassage = editingPassageId === passage.id;

            return (
              <article
                key={passage.id}
                id={`passage-${passage.id}`}
                className="bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col gap-5"
              >
                <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant">
                  <h2 className="text-[18px] font-semibold text-on-surface tabular-nums">
                    Nhóm câu {passage.questionRange[0]}–{passage.questionRange[1]} · Part {passage.part} ({passage.title})
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      if (isEditingPassage) {
                        handleSavePassage(passage);
                      } else {
                        setDraftPassageText(passage.paragraphs.join('\n\n'));
                        setEditingPassageId(passage.id);
                      }
                    }}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-[12px] font-semibold transition-colors',
                      isEditingPassage
                        ? 'bg-primary text-on-primary border-primary'
                        : 'border-outline-variant bg-surface text-on-surface hover:bg-surface-variant'
                    )}
                  >
                    <FileEdit className="w-3.5 h-3.5" />
                    <span>
                      {isEditingPassage ? 'Lưu bài đọc' : 'Chỉnh sửa bài đọc'}
                    </span>
                  </button>
                </header>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  {/* Left: Reading passage + optional image */}
                  <div className="xl:col-span-6 flex flex-col gap-4 bg-background border border-outline-variant rounded-xl p-5">
                    <p className="text-[12px] text-on-surface-variant italic">
                      {passage.instruction}
                    </p>

                    {isEditingPassage ? (
                      <textarea
                        value={draftPassageText}
                        onChange={(e) => setDraftPassageText(e.target.value)}
                        rows={8}
                        className="w-full rounded-xl border border-outline-variant bg-surface p-3.5 text-[14px] text-on-surface leading-relaxed focus:outline-none focus:border-interactive"
                      />
                    ) : (
                      <div className="text-[14px] text-on-surface leading-relaxed flex flex-col gap-3">
                        {passage.paragraphs.map((para, i) => (
                          <p key={i}>{renderHighlightedPassage(para)}</p>
                        ))}
                      </div>
                    )}

                    {passage.imageUrl && (
                      <div className="rounded-xl border border-outline-variant bg-surface p-2">
                        <div className="relative w-full h-48 rounded-lg overflow-hidden bg-surface-variant">
                          <Image
                            src={passage.imageUrl}
                            alt={passage.title}
                            fill
                            sizes="(max-width: 1280px) 100vw, 500px"
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        {passage.imageCaption && (
                          <p className="text-[12px] text-on-surface-variant mt-2 px-1">
                            {passage.imageCaption}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right: Stacked dependent questions */}
                  <div className="xl:col-span-6 flex flex-col gap-3">
                    {dependentQuestions.map((dq) => (
                      <div
                        key={dq.number}
                        className={cn(
                          'p-4 rounded-xl border bg-surface flex flex-col gap-3',
                          selectedQ === dq.number
                            ? 'border-interactive ring-1 ring-interactive/30'
                            : 'border-outline-variant'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14px] font-semibold text-on-surface tabular-nums">
                            Câu {dq.number}
                          </span>
                          <span className="text-[12px] font-semibold text-on-success-container tabular-nums">
                            Đáp án: ({dq.correctAnswer})
                          </span>
                        </div>

                        {passage.part === 7 && (
                          <p className="text-[13px] font-medium text-on-surface">
                            {dq.prompt}
                          </p>
                        )}

                        <div
                          className={cn(
                            'grid gap-2',
                            dq.options.some((o) => o.text.length > 26)
                              ? 'grid-cols-1'
                              : 'grid-cols-2'
                          )}
                        >
                          {dq.options.map((opt) => {
                            const isCorrect = opt.key === dq.correctAnswer;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() => {
                                  handleQuestionFieldChange(dq, {
                                    correctAnswer: opt.key,
                                  });
                                  showToast(
                                    `Đã cập nhật đáp án đúng Câu ${dq.number} thành (${opt.key}).`
                                  );
                                }}
                                className={cn(
                                  'px-3 py-2 rounded-lg text-left text-[13px] border transition-colors',
                                  isCorrect
                                    ? 'bg-success-container border-success text-on-success-container font-semibold'
                                    : 'bg-background border-outline-variant text-on-surface hover:border-interactive'
                                )}
                              >
                                ({opt.key}) {opt.text}
                              </button>
                            );
                          })}
                        </div>

                        {dq.hint && (
                          <p className="text-[12px] text-on-interactive-container bg-interactive-container px-3 py-2 rounded-lg">
                            Gợi ý: {dq.hint}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </main>
      </div>
    </div>
  );
}
