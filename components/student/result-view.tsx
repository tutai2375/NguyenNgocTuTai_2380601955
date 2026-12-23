'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Home, Lightbulb } from 'lucide-react';
import { MobileFrame } from './mobile-frame';
import { useApp } from '@/components/providers/app-provider';
import { cn } from '@/lib/utils';

type ReviewFilter = 'all' | 'correct' | 'wrong' | 'skipped';

interface ResultViewProps {
  attemptId: string;
}

function formatDurationVN(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m} phút ${String(s).padStart(2, '0')} giây`;
}

export function ResultView({ attemptId }: ResultViewProps) {
  const { getAttemptById, getExamById } = useApp();
  const attempt = getAttemptById(attemptId);
  const exam = attempt ? getExamById(attempt.examId) : undefined;
  const [filter, setFilter] = useState<ReviewFilter>('wrong');

  const detailedItems = useMemo(() => {
    if (!attempt || !exam) return [];
    return exam.questions
      .map((q) => {
        const chosen = attempt.answers[q.number];
        const status: 'correct' | 'wrong' | 'skipped' = !chosen
          ? 'skipped'
          : chosen === q.correctAnswer
            ? 'correct'
            : 'wrong';
        const chosenOpt = q.options.find((o) => o.key === chosen);
        const correctOpt = q.options.find((o) => o.key === q.correctAnswer);
        return {
          question: q,
          chosen,
          chosenOpt,
          correctOpt,
          status,
        };
      })
      .filter((item) => (filter === 'all' ? true : item.status === filter));
  }, [attempt, exam, filter]);

  if (!attempt || !exam) {
    return (
      <MobileFrame>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-4">
          <h1 className="text-[18px] font-semibold text-on-surface">
            Không tìm thấy kết quả bài thi
          </h1>
          <Link
            href="/student"
            className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-[14px] font-semibold"
          >
            Quay lại danh sách đề thi
          </Link>
        </div>
      </MobileFrame>
    );
  }

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const ratio =
    attempt.totalQuestions > 0
      ? attempt.correctCount / attempt.totalQuestions
      : 0;
  const dashOffset = circumference * (1 - ratio);

  return (
    <MobileFrame showDesktopReturn={false}>
      {/* Header */}
      <header className="sticky top-0 z-20 h-14 bg-surface border-b border-outline-variant px-4 flex items-center justify-between sm:rounded-t-[28px]">
        <h1 className="text-[18px] font-semibold text-on-surface">
          Kết quả bài thi
        </h1>
        <Link
          href="/student"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-container text-on-primary-container text-[12px] font-semibold hover:bg-primary hover:text-on-primary transition-colors"
        >
          <Home className="w-4 h-4" />
          <span>Trang chủ</span>
        </Link>
      </header>

      <main className="flex-1 p-4 pb-24 flex flex-col gap-4">
        {/* Circular score ring summary card */}
        <section
          className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-xs flex flex-col items-center gap-4"
          aria-label="Tổng quan điểm số"
        >
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg
              className="w-full h-full -rotate-90"
              viewBox="0 0 120 120"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="10"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke="#10B981"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center tabular-nums">
              <span className="text-[24px] font-bold text-on-surface">
                {attempt.correctCount} / {attempt.totalQuestions}
              </span>
              <span className="text-[12px] font-medium text-on-surface-variant">
                câu đúng
              </span>
            </div>
          </div>

          <p className="text-[12px] text-on-surface-variant tabular-nums">
            Thời gian làm bài:{' '}
            <strong className="text-on-surface font-semibold">
              {formatDurationVN(attempt.durationSeconds)}
            </strong>
          </p>

          {/* 3 Summary tiles */}
          <div className="w-full grid grid-cols-3 gap-2.5 tabular-nums">
            <div className="rounded-xl bg-success-container p-3 text-center">
              <span className="text-[18px] font-bold text-on-success-container block">
                {attempt.correctCount}
              </span>
              <span className="text-[12px] font-semibold text-on-success-container">
                Câu đúng
              </span>
            </div>
            <div className="rounded-xl bg-error-container p-3 text-center">
              <span className="text-[18px] font-bold text-on-error-container block">
                {attempt.wrongCount}
              </span>
              <span className="text-[12px] font-semibold text-on-error-container">
                Câu sai
              </span>
            </div>
            <div className="rounded-xl bg-neutral-container p-3 text-center">
              <span className="text-[18px] font-bold text-on-neutral-container block">
                {attempt.skippedCount}
              </span>
              <span className="text-[12px] font-semibold text-on-neutral-container">
                Bỏ qua
              </span>
            </div>
          </div>
        </section>

        {/* Part breakdown bars */}
        <section
          className="bg-surface border border-outline-variant rounded-2xl p-4 shadow-xs flex flex-col gap-3.5"
          aria-label="Phân tích theo từng phần"
        >
          <h2 className="text-[16px] font-semibold text-on-surface">
            Phân tích theo từng phần
          </h2>
          <div className="flex flex-col gap-3 tabular-nums">
            {attempt.partStats.map((ps) => {
              const pct = ps.total > 0 ? Math.round((ps.correct / ps.total) * 100) : 0;
              const partLabel =
                ps.part === 5
                  ? 'Part 5 (Câu hỏi độc lập)'
                  : ps.part === 6
                    ? 'Part 6 (Hoàn thành đoạn văn)'
                    : 'Part 7 (Đọc hiểu)';
              return (
                <div key={ps.part} className="flex flex-col gap-1">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-on-surface">{partLabel}</span>
                    <span className="text-primary font-semibold">
                      {ps.correct} / {ps.total}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-neutral-container overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-300',
                        ps.part === 7 ? 'bg-interactive' : 'bg-success'
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Detailed answer review */}
        <section className="flex flex-col gap-3" aria-label="Chi tiết bài làm">
          <h2 className="text-[16px] font-semibold text-on-surface">
            Chi tiết bài làm
          </h2>

          <div
            className="flex items-center gap-2 overflow-x-auto pb-0.5"
            role="tablist"
          >
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'correct', label: 'Đúng' },
                { id: 'wrong', label: 'Sai' },
                { id: 'skipped', label: 'Bỏ qua' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  'px-3.5 py-1.5 min-h-[36px] rounded-full text-[12px] font-semibold shrink-0 transition-colors whitespace-nowrap',
                  filter === tab.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface border border-outline-variant text-on-surface-variant'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {detailedItems.length === 0 ? (
              <div className="bg-surface border border-outline-variant rounded-2xl p-6 text-center text-[13px] text-on-surface-variant">
                Không có câu hỏi nào trong nhóm này.
              </div>
            ) : (
              detailedItems.slice(0, 20).map((item) => (
                <article
                  key={item.question.number}
                  className="bg-surface border border-outline-variant rounded-2xl p-4 shadow-xs flex flex-col gap-2.5"
                >
                  <header className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-on-surface tabular-nums">
                      Câu {item.question.number} · Part {item.question.part}
                    </span>
                    <span
                      className={cn(
                        'text-[12px] font-semibold',
                        item.status === 'correct'
                          ? 'text-on-success-container'
                          : item.status === 'wrong'
                            ? 'text-on-error-container'
                            : 'text-on-neutral-container'
                      )}
                    >
                      {item.status === 'correct'
                        ? 'Đúng'
                        : item.status === 'wrong'
                          ? 'Sai'
                          : 'Bỏ qua'}
                    </span>
                  </header>

                  <div className="flex flex-col gap-1 text-[13px]">
                    {item.status === 'wrong' && (
                      <p className="text-on-error-container">
                        Bạn chọn:{' '}
                        <span className="line-through font-medium">
                          ({item.chosen}) {item.chosenOpt?.text}
                        </span>
                      </p>
                    )}
                    {item.status === 'correct' && (
                      <p className="text-on-success-container font-medium">
                        Bạn chọn: ({item.chosen}) {item.chosenOpt?.text}
                      </p>
                    )}
                    {item.status !== 'correct' && (
                      <p className="text-on-success-container font-semibold">
                        Đáp án đúng: ({item.question.correctAnswer}){' '}
                        {item.correctOpt?.text}
                      </p>
                    )}
                  </div>

                  {item.question.hint && (
                    <details className="rounded-xl bg-interactive-container p-3">
                      <summary className="cursor-pointer text-[12px] font-semibold text-on-interactive-container flex items-center gap-1.5 list-none">
                        <Lightbulb className="w-4 h-4 shrink-0" />
                        <span>Xem gợi ý giải thích</span>
                      </summary>
                      <p className="text-[12px] text-on-surface mt-2 leading-relaxed">
                        {item.question.hint}
                      </p>
                    </details>
                  )}
                </article>
              ))
            )}
          </div>
        </section>
      </main>

      {/* Fixed Bottom CTA */}
      <footer className="sticky bottom-0 inset-x-0 z-20 bg-surface border-t border-outline-variant p-4 sm:rounded-b-[28px]">
        <Link
          href="/student"
          className="w-full min-h-[44px] rounded-xl bg-primary text-on-primary text-[14px] font-semibold flex items-center justify-center hover:bg-interactive transition-colors"
        >
          Quay lại danh sách đề thi
        </Link>
      </footer>
    </MobileFrame>
  );
}
