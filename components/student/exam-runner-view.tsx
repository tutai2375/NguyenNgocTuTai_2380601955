'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Timer,
  X,
  ZoomIn,
} from 'lucide-react';
import { MobileFrame } from './mobile-frame';
import { useApp } from '@/components/providers/app-provider';
import type { AnswerOptionKey, Question } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ExamRunnerViewProps {
  examId: string;
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ExamRunnerView({ examId }: ExamRunnerViewProps) {
  const router = useRouter();
  const { getExamById, submitAttempt } = useApp();
  const exam = getExamById(examId);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, AnswerOptionKey>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(
    (exam?.durationMinutes ?? 75) * 60
  );
  const [showGridModal, setShowGridModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null);
  const [passageHeight, setPassageHeight] = useState(250);
  const dragStartRef = useRef<{ y: number; height: number } | null>(null);
  const hasAutoSubmittedRef = useRef(false);

  const questions: Question[] = useMemo(() => exam?.questions ?? [], [exam]);
  const currentQuestion = questions[currentIndex];

  const activePassage = useMemo(() => {
    if (!exam || !currentQuestion?.passageId) return undefined;
    return exam.passages.find((p) => p.id === currentQuestion.passageId);
  }, [exam, currentQuestion]);

  const totalQuestions = questions.length;
  const answeredCount = Object.keys(answers).length;
  const unansweredQuestions = useMemo(
    () => questions.filter((q) => !answers[q.number]),
    [questions, answers]
  );
  const progressPct =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const isTimeWarning = remainingSeconds <= 5 * 60;

  // Countdown timer
  useEffect(() => {
    if (!exam) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [exam]);

  const handleConfirmSubmit = React.useCallback(() => {
    if (!exam) return;
    const elapsed = Math.max(1, exam.durationMinutes * 60 - remainingSeconds);
    const attempt = submitAttempt(
      exam.id,
      answers,
      elapsed,
      questions.map((q) => q.number)
    );
    router.push(`/student/result/${attempt.id}`);
  }, [exam, remainingSeconds, submitAttempt, answers, questions, router]);

  // Auto-submit on 00:00
  useEffect(() => {
    if (remainingSeconds === 0 && exam && !hasAutoSubmittedRef.current) {
      hasAutoSubmittedRef.current = true;
      handleConfirmSubmit();
    }
  }, [remainingSeconds, exam, handleConfirmSubmit]);

  if (!exam || !currentQuestion) {
    return (
      <MobileFrame>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-4">
          <h1 className="text-[18px] font-semibold text-on-surface">
            Không tìm thấy bài thi
          </h1>
          <Link
            href="/student"
            className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-[14px] font-semibold"
          >
            Quay lại danh sách đề
          </Link>
        </div>
      </MobileFrame>
    );
  }

  const selectedAnswer = answers[currentQuestion.number];

  const handleSelectOption = (key: AnswerOptionKey) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.number]: key }));
  };

  const handleClearOption = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.number];
      return next;
    });
  };

  const jumpToQuestionNumber = (qNum: number) => {
    const idx = questions.findIndex((q) => q.number === qNum);
    if (idx >= 0) {
      setCurrentIndex(idx);
    }
    setShowGridModal(false);
    setShowSubmitModal(false);
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { y: e.clientY, height: passageHeight };
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const delta = e.clientY - dragStartRef.current.y;
    const clamped = Math.min(420, Math.max(140, dragStartRef.current.height + delta));
    setPassageHeight(clamped);
  };

  const handleResizePointerUp = () => {
    dragStartRef.current = null;
  };

  const renderPassageWithBlanks = (paragraph: string) => {
    const parts = paragraph.split(/(\[\d{3}\])/g);
    return parts.map((segment, idx) => {
      const match = segment.match(/^\[(\d{3})\]$/);
      if (match) {
        const blankNum = Number(match[1]);
        const isActiveBlank = blankNum === currentQuestion.number;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => jumpToQuestionNumber(blankNum)}
            className={cn(
              'inline-flex items-center px-2 py-0.5 mx-0.5 rounded-full font-mono text-[12px] font-semibold transition-colors',
              isActiveBlank
                ? 'bg-interactive text-on-interactive'
                : answers[blankNum]
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-interactive-container text-on-interactive-container'
            )}
          >
            {segment}
          </button>
        );
      }
      return <React.Fragment key={idx}>{segment}</React.Fragment>;
    });
  };

  const isSplitLevel2 = currentQuestion.part === 6 || currentQuestion.part === 7;

  return (
    <MobileFrame showDesktopReturn={false}>
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant sm:rounded-t-[28px] shrink-0">
        <div className="h-14 px-4 flex items-center justify-between gap-2">
          <Link
            href="/student"
            aria-label="Thoát bài thi"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-variant shrink-0"
          >
            <X className="w-5 h-5" />
          </Link>

          <div className="flex flex-col items-center leading-tight">
            <span className="text-[11px] font-semibold text-on-surface-variant tabular-nums">
              {activePassage && currentQuestion.part === 6
                ? `Part 6 · Câu ${activePassage.questionRange[0]}–${activePassage.questionRange[1]}`
                : `Part ${currentQuestion.part} · Câu ${currentQuestion.number}/${totalQuestions}`}
            </span>
            <div
              className={cn(
                'inline-flex items-center gap-1 font-mono text-[16px] font-bold tabular-nums',
                isTimeWarning ? 'text-on-error-container' : 'text-primary'
              )}
            >
              <Timer className="w-4 h-4" />
              <span>{formatTimer(remainingSeconds)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="px-3 py-1.5 min-h-[36px] rounded-lg bg-primary text-on-primary text-[13px] font-semibold hover:bg-interactive transition-colors whitespace-nowrap shrink-0"
          >
            Nộp bài
          </button>
        </div>

        {/* Thin progress bar */}
        <div className="px-4 pb-2.5 flex flex-col gap-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-on-surface-variant tabular-nums">
            <span>
              Đã làm: {answeredCount} / {totalQuestions} câu
            </span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-neutral-container overflow-hidden">
            <div
              className="h-full bg-interactive rounded-full transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Low time amber warning strip (Mobile 4) */}
        {isTimeWarning && (
          <div className="bg-warning-container border-t border-warning px-4 py-2 flex items-center gap-2 text-on-warning-container">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span className="text-[12px] font-semibold leading-snug">
              Còn dưới 5 phút! Hệ thống sẽ tự động thu bài và khóa đáp án khi hết giờ.
            </span>
          </div>
        )}
      </header>

      {/* Exam Content */}
      {isSplitLevel2 && activePassage ? (
        /* LEVEL 2: Resizable vertical split pane (Part 6 & 7 — Mobile 3) */
        <main className="flex-1 flex flex-col pb-20">
          <section
            style={{ height: `${passageHeight}px` }}
            className="p-4 bg-background overflow-y-auto shrink-0"
            aria-label="Nội dung bài đọc"
          >
            <div className="bg-surface border border-outline-variant rounded-2xl p-4 shadow-xs flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[12px] font-semibold text-primary leading-snug">
                  {activePassage.instruction}
                </span>
                {activePassage.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setZoomImageUrl(activePassage.imageUrl ?? null)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary-container text-on-primary-container text-[11px] font-semibold shrink-0 whitespace-nowrap"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Phóng to ảnh</span>
                  </button>
                )}
              </div>

              <div className="text-[14px] text-on-surface leading-relaxed flex flex-col gap-2.5">
                {activePassage.paragraphs.map((p, idx) => (
                  <p key={idx}>{renderPassageWithBlanks(p)}</p>
                ))}
              </div>

              {activePassage.imageUrl && (
                <button
                  type="button"
                  onClick={() => setZoomImageUrl(activePassage.imageUrl ?? null)}
                  className="relative w-full h-28 rounded-xl overflow-hidden border border-outline-variant bg-surface-variant"
                >
                  <Image
                    src={activePassage.imageUrl}
                    alt={activePassage.title}
                    fill
                    sizes="420px"
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                </button>
              )}
            </div>
          </section>

          {/* Draggable divider bar */}
          <div
            role="separator"
            aria-label="Thanh kéo điều chỉnh khung bài đọc"
            onPointerDown={handleResizePointerDown}
            onPointerMove={handleResizePointerMove}
            onPointerUp={handleResizePointerUp}
            className="h-5 bg-surface-variant border-y border-outline-variant flex items-center justify-center shrink-0 cursor-row-resize touch-none"
          >
            <div className="w-10 h-1 rounded-full bg-outline" />
          </div>

          {/* Dependent Question Below */}
          <section
            className="flex-1 p-4 flex flex-col gap-3"
            aria-label="Câu hỏi hiện tại"
          >
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-[16px] font-semibold text-on-surface tabular-nums">
                Câu {currentQuestion.number}
              </h1>
              {selectedAnswer && (
                <button
                  type="button"
                  onClick={handleClearOption}
                  className="px-3 py-1 rounded-full border border-outline-variant bg-surface text-on-surface-variant text-[12px] font-semibold hover:bg-surface-variant"
                >
                  Bỏ chọn
                </button>
              )}
            </div>

            {currentQuestion.part === 7 && (
              <p className="text-[15px] text-on-surface font-medium leading-relaxed">
                {currentQuestion.prompt}
              </p>
            )}

            <div
              className="flex flex-col gap-2.5"
              role="radiogroup"
              aria-label={`Đáp án câu ${currentQuestion.number}`}
            >
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedAnswer === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectOption(opt.key)}
                    className={cn(
                      'w-full min-h-[48px] rounded-2xl p-3 flex items-center gap-3 text-left transition-colors',
                      isSelected
                        ? 'border-2 border-interactive bg-interactive-container'
                        : 'border border-outline-variant bg-surface hover:border-interactive/60'
                    )}
                  >
                    <span
                      className={cn(
                        'w-7 h-7 rounded-full text-[13px] font-semibold flex items-center justify-center shrink-0',
                        isSelected
                          ? 'bg-interactive text-on-interactive'
                          : 'bg-surface-variant text-on-surface-variant'
                      )}
                    >
                      {opt.key}
                    </span>
                    <span
                      className={cn(
                        'text-[14px] leading-snug',
                        isSelected
                          ? 'text-on-interactive-container font-semibold'
                          : 'text-on-surface'
                      )}
                    >
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </main>
      ) : (
        /* LEVEL 1: Independent question card (Part 5 — Mobile 2) */
        <main className="flex-1 p-4 pb-24 flex flex-col gap-4">
          <article className="bg-surface border border-outline-variant rounded-2xl p-5 shadow-xs flex flex-col gap-5">
            <header className="flex items-center justify-between gap-2 pb-3 border-b border-outline-variant">
              <h1 className="text-[16px] font-semibold text-on-surface tabular-nums">
                Câu {currentQuestion.number}
              </h1>
              {selectedAnswer && (
                <button
                  type="button"
                  onClick={handleClearOption}
                  className="px-3 py-1 rounded-full border border-outline-variant bg-background text-on-surface-variant text-[12px] font-semibold hover:bg-surface-variant"
                >
                  Bỏ chọn
                </button>
              )}
            </header>

            <p className="text-[16px] text-on-surface leading-relaxed">
              {currentQuestion.prompt}
            </p>

            <div
              className="flex flex-col gap-3"
              role="radiogroup"
              aria-label="Lựa chọn đáp án"
            >
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedAnswer === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectOption(opt.key)}
                    className={cn(
                      'w-full min-h-[52px] rounded-2xl p-3.5 flex items-center gap-3 text-left transition-colors',
                      isSelected
                        ? 'border-2 border-interactive bg-interactive-container'
                        : 'border border-outline-variant bg-surface hover:border-interactive/60'
                    )}
                  >
                    <span
                      className={cn(
                        'w-8 h-8 rounded-full text-[14px] font-semibold flex items-center justify-center shrink-0',
                        isSelected
                          ? 'bg-interactive text-on-interactive'
                          : 'bg-surface-variant text-on-surface-variant'
                      )}
                    >
                      {opt.key}
                    </span>
                    <span
                      className={cn(
                        'text-[16px]',
                        isSelected
                          ? 'text-on-interactive-container font-semibold'
                          : 'text-on-surface'
                      )}
                    >
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </article>
        </main>
      )}

      {/* Sticky Bottom Controls */}
      <footer className="sticky bottom-0 inset-x-0 z-20 bg-surface border-t border-outline-variant px-3 py-2.5 flex items-center justify-between gap-2 sm:rounded-b-[28px]">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          className="min-h-[44px] px-3 rounded-xl border border-outline-variant bg-surface text-on-surface text-[13px] font-semibold inline-flex items-center gap-1 disabled:opacity-40 whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Câu trước</span>
        </button>

        <button
          type="button"
          onClick={() => setShowGridModal(true)}
          className="min-h-[44px] px-3 rounded-xl bg-primary-container text-on-primary-container text-[12px] font-semibold inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>
            Danh sách ({answeredCount}/{totalQuestions})
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (currentIndex < totalQuestions - 1) {
              setCurrentIndex((i) => i + 1);
            } else {
              setShowSubmitModal(true);
            }
          }}
          className="min-h-[44px] px-3 rounded-xl bg-primary text-on-primary text-[13px] font-semibold inline-flex items-center gap-1 hover:bg-interactive transition-colors whitespace-nowrap"
        >
          <span>{currentIndex === totalQuestions - 1 ? 'Nộp bài' : 'Câu tiếp'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </footer>

      {/* Question Navigator Grid Sheet */}
      <AnimatePresence>
        {showGridModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-on-surface/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setShowGridModal(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-[420px] max-h-[80vh] bg-surface rounded-t-3xl sm:rounded-3xl p-5 flex flex-col gap-4 border border-outline-variant shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-semibold text-on-surface">
                  Danh sách câu hỏi (101–200)
                </h2>
                <button
                  type="button"
                  onClick={() => setShowGridModal(false)}
                  className="p-1.5 rounded-lg hover:bg-surface-variant text-on-surface-variant"
                  aria-label="Đóng danh sách câu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="overflow-y-auto grid grid-cols-6 gap-2 tabular-nums pr-1">
                {questions.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.number]);
                  const isCurr = idx === currentIndex;
                  return (
                    <button
                      key={q.number}
                      type="button"
                      onClick={() => jumpToQuestionNumber(q.number)}
                      className={cn(
                        'h-10 rounded-lg text-[13px] font-semibold transition-colors',
                        isCurr
                          ? 'bg-primary text-on-primary ring-2 ring-interactive/40'
                          : isAnswered
                            ? 'bg-interactive-container text-on-interactive-container border border-interactive/30'
                            : 'bg-surface-variant text-on-surface-variant'
                      )}
                    >
                      {q.number}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile 4: Submit Confirmation Modal */}
      <AnimatePresence>
        {showSubmitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-on-surface/50 p-4 flex items-center justify-center"
          >
            <motion.div
              role="alertdialog"
              aria-labelledby="submit-modal-title"
              aria-describedby="submit-modal-desc"
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-sm bg-surface border border-outline-variant rounded-[20px] p-6 shadow-xl flex flex-col gap-5"
            >
              <header className="flex flex-col items-center text-center gap-2">
                <div className="w-12 h-12 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <h2
                  id="submit-modal-title"
                  className="text-[18px] font-semibold text-on-surface"
                >
                  Xác nhận nộp bài thi?
                </h2>
              </header>

              {/* Answered / Unanswered summary tiles */}
              <div className="grid grid-cols-2 gap-3 tabular-nums">
                <div className="rounded-2xl bg-interactive-container border border-interactive/20 p-3.5 text-center">
                  <span className="text-[12px] font-semibold text-on-interactive-container block">
                    Đã trả lời
                  </span>
                  <span className="text-[18px] font-bold text-interactive block mt-1">
                    {answeredCount} câu
                  </span>
                </div>
                <div className="rounded-2xl bg-warning-container border border-warning/30 p-3.5 text-center">
                  <span className="text-[12px] font-semibold text-on-warning-container block">
                    Chưa làm
                  </span>
                  <span className="text-[18px] font-bold text-on-warning-container block mt-1">
                    {unansweredQuestions.length} câu
                  </span>
                </div>
              </div>

              <p
                id="submit-modal-desc"
                className="text-[14px] text-on-surface-variant text-center leading-relaxed"
              >
                {unansweredQuestions.length > 0
                  ? `Bạn vẫn còn ${unansweredQuestions.length} câu hỏi chưa hoàn thành. Vui lòng kiểm tra lại hoặc xác nhận nộp bài ngay.`
                  : 'Bạn đã hoàn thành tất cả câu hỏi. Nhấn xác nhận để chấm điểm ngay.'}
              </p>

              {/* Scrollable chips to jump back to unanswered questions */}
              {unansweredQuestions.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-on-surface-variant">
                    Bấm để quay lại câu chưa làm:
                  </span>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 tabular-nums">
                    {unansweredQuestions.slice(0, 12).map((uq) => (
                      <button
                        key={uq.number}
                        type="button"
                        onClick={() => jumpToQuestionNumber(uq.number)}
                        className="px-3 py-1 rounded-full bg-warning-container border border-warning/40 text-on-warning-container text-[12px] font-semibold shrink-0 whitespace-nowrap"
                      >
                        Câu {uq.number}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <footer className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="min-h-[44px] px-3 rounded-xl bg-surface border border-outline-variant text-on-surface text-[13px] font-semibold hover:bg-surface-variant transition-colors"
                >
                  Quay lại làm tiếp
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSubmit}
                  className="min-h-[44px] px-3 rounded-xl bg-primary text-on-primary text-[13px] font-semibold hover:bg-interactive transition-colors"
                >
                  Xác nhận nộp bài
                </button>
              </footer>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image Zoom Lightbox */}
      <AnimatePresence>
        {zoomImageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomImageUrl(null)}
            className="fixed inset-0 z-50 bg-on-surface/80 p-4 flex items-center justify-center"
          >
            <div
              className="relative w-full max-w-2xl aspect-video bg-surface rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={zoomImageUrl}
                alt="Phóng to ảnh minh họa bài đọc"
                fill
                sizes="(max-width: 768px) 100vw, 672px"
                className="object-contain"
                referrerPolicy="no-referrer"
              />
              <button
                type="button"
                onClick={() => setZoomImageUrl(null)}
                aria-label="Đóng ảnh phóng to"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-on-surface/70 text-white flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MobileFrame>
  );
}
