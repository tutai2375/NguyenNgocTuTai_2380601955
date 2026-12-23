'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { AnswerOptionKey, Exam, ExamAttempt, ExamStatus, PassageGroup, Question } from '@/lib/types';
import { INITIAL_ATTEMPTS, INITIAL_EXAMS, STUDENT_PROFILE } from '@/lib/seed-data';

const STORAGE_KEY_EXAMS = 'toeic_studio_exams_v1';
const STORAGE_KEY_ATTEMPTS = 'toeic_studio_attempts_v1';

interface AppContextValue {
  exams: Exam[];
  attempts: ExamAttempt[];
  isHydrated: boolean;
  toggleExamStatus: (examId: string) => void;
  setExamStatus: (examId: string, status: ExamStatus) => void;
  updateQuestion: (examId: string, updatedQuestion: Question) => void;
  updatePassage: (examId: string, updatedPassage: PassageGroup) => void;
  addExam: (
    examData: Omit<Exam, 'id' | 'updatedAt' | 'attemptsCount' | 'averageScore' | 'passRate' | 'analytics'>
  ) => Exam;
  submitAttempt: (
    examId: string,
    answers: Record<number, AnswerOptionKey>,
    durationSeconds: number,
    questionOrder?: number[]
  ) => ExamAttempt;
  getExamById: (examId: string) => Exam | undefined;
  getAttemptById: (attemptId: string) => ExamAttempt | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

function formatTodayVN(): string {
  const now = new Date();
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  return `${d}/${m}/${y}`;
}

function formatNowTimestamp(): string {
  const now = new Date();
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${d}/${m}/${y} • ${hh}:${mm}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [exams, setExams] = useState<Exam[]>(INITIAL_EXAMS);
  const [attempts, setAttempts] = useState<ExamAttempt[]>(INITIAL_ATTEMPTS);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const savedExams = window.localStorage.getItem(STORAGE_KEY_EXAMS);
        const savedAttempts = window.localStorage.getItem(STORAGE_KEY_ATTEMPTS);
        if (savedExams) {
          const parsed = JSON.parse(savedExams) as Exam[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setExams(parsed);
          }
        }
        if (savedAttempts) {
          const parsed = JSON.parse(savedAttempts) as ExamAttempt[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setAttempts(parsed);
          }
        }
      } catch {
        // Fallback safely to seed data if storage is unavailable
      } finally {
        setIsHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY_EXAMS, JSON.stringify(exams));
    } catch {
      // Ignore quota errors
    }
  }, [exams, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY_ATTEMPTS, JSON.stringify(attempts));
    } catch {
      // Ignore quota errors
    }
  }, [attempts, isHydrated]);

  const toggleExamStatus = useCallback((examId: string) => {
    setExams((prev) =>
      prev.map((exam) =>
        exam.id === examId
          ? {
              ...exam,
              status: exam.status === 'published' ? 'draft' : 'published',
              updatedAt: formatTodayVN(),
            }
          : exam
      )
    );
  }, []);

  const setExamStatus = useCallback((examId: string, status: ExamStatus) => {
    setExams((prev) =>
      prev.map((exam) =>
        exam.id === examId
          ? {
              ...exam,
              status,
              updatedAt: formatTodayVN(),
            }
          : exam
      )
    );
  }, []);

  const updateQuestion = useCallback((examId: string, updatedQuestion: Question) => {
    setExams((prev) =>
      prev.map((exam) => {
        if (exam.id !== examId) return exam;
        return {
          ...exam,
          updatedAt: formatTodayVN(),
          questions: exam.questions.map((q) =>
            q.number === updatedQuestion.number ? updatedQuestion : q
          ),
        };
      })
    );
  }, []);

  const updatePassage = useCallback((examId: string, updatedPassage: PassageGroup) => {
    setExams((prev) =>
      prev.map((exam) => {
        if (exam.id !== examId) return exam;
        return {
          ...exam,
          updatedAt: formatTodayVN(),
          passages: exam.passages.map((p) =>
            p.id === updatedPassage.id ? updatedPassage : p
          ),
        };
      })
    );
  }, []);

  const addExam = useCallback(
    (
      examData: Omit<
        Exam,
        'id' | 'updatedAt' | 'attemptsCount' | 'averageScore' | 'passRate' | 'analytics'
      >
    ): Exam => {
      const id = `toeic-custom-${Date.now()}`;
      const newExam: Exam = {
        ...examData,
        id,
        updatedAt: formatTodayVN(),
        attemptsCount: 0,
        averageScore: 0,
        passRate: 0,
        analytics: {
          examId: id,
          sessionLabel: 'Vừa tạo mới',
          totalAttempts: 0,
          averageScore: 0,
          highestScore: 0,
          onTimeRate: 0,
          onTimeCount: 0,
          avgSkipped: 0,
          distribution: [
            { range: '0–40', count: 0, highlight: 'default' },
            { range: '41–55', count: 0, highlight: 'default' },
            { range: '56–70', count: 0, highlight: 'interactive' },
            { range: '71–85', count: 0, highlight: 'primary' },
            { range: '86–100', count: 0, highlight: 'success' },
          ],
          partBreakdown: [
            { part: 5, totalQuestions: 30, correctPct: 0, wrongPct: 0, skippedPct: 100 },
            { part: 6, totalQuestions: 16, correctPct: 0, wrongPct: 0, skippedPct: 100 },
            { part: 7, totalQuestions: 54, correctPct: 0, wrongPct: 0, skippedPct: 100 },
          ],
          topMissed: [],
        },
      };
      setExams((prev) => [newExam, ...prev]);
      return newExam;
    },
    []
  );

  const submitAttempt = useCallback(
    (
      examId: string,
      answers: Record<number, AnswerOptionKey>,
      durationSeconds: number,
      questionOrder?: number[]
    ): ExamAttempt => {
      const exam = exams.find((e) => e.id === examId) ?? exams[0];
      let correctCount = 0;
      let wrongCount = 0;
      let skippedCount = 0;

      const partTotals: Record<5 | 6 | 7, { correct: number; total: number }> = {
        5: { correct: 0, total: 0 },
        6: { correct: 0, total: 0 },
        7: { correct: 0, total: 0 },
      };

      for (const q of exam.questions) {
        partTotals[q.part].total += 1;
        const selected = answers[q.number];
        if (!selected) {
          skippedCount += 1;
        } else if (selected === q.correctAnswer) {
          correctCount += 1;
          partTotals[q.part].correct += 1;
        } else {
          wrongCount += 1;
        }
      }

      const attempt: ExamAttempt = {
        id: `attempt-${Date.now()}`,
        examId: exam.id,
        examTitle: exam.title,
        studentName: STUDENT_PROFILE.fullName,
        studentId: STUDENT_PROFILE.studentId,
        submittedAt: formatNowTimestamp(),
        durationSeconds,
        answers,
        totalQuestions: exam.questions.length,
        correctCount,
        wrongCount,
        skippedCount,
        partStats: [
          { part: 5, correct: partTotals[5].correct, total: partTotals[5].total },
          { part: 6, correct: partTotals[6].correct, total: partTotals[6].total },
          { part: 7, correct: partTotals[7].correct, total: partTotals[7].total },
        ],
        questionOrder,
      };

      setAttempts((prev) => [attempt, ...prev]);

      // Update aggregate stats on the exam
      setExams((prev) =>
        prev.map((ex) => {
          if (ex.id !== exam.id) return ex;
          const newCount = ex.attemptsCount + 1;
          const scorePct = (correctCount / exam.questions.length) * 100;
          const newAvg = Number(
            ((ex.averageScore * ex.attemptsCount + scorePct) / newCount).toFixed(1)
          );
          const distIndex =
            scorePct <= 40 ? 0 : scorePct <= 55 ? 1 : scorePct <= 70 ? 2 : scorePct <= 85 ? 3 : 4;
          const updatedDist = ex.analytics.distribution.map((b, i) =>
            i === distIndex ? { ...b, count: b.count + 1 } : b
          );

          return {
            ...ex,
            attemptsCount: newCount,
            averageScore: newAvg,
            analytics: {
              ...ex.analytics,
              totalAttempts: ex.analytics.totalAttempts + 1,
              averageScore: newAvg,
              highestScore: Math.max(ex.analytics.highestScore, Math.round(scorePct)),
              distribution: updatedDist,
            },
          };
        })
      );

      return attempt;
    },
    [exams]
  );

  const getExamById = useCallback(
    (examId: string) => exams.find((e) => e.id === examId),
    [exams]
  );

  const getAttemptById = useCallback(
    (attemptId: string) => attempts.find((a) => a.id === attemptId),
    [attempts]
  );

  return (
    <AppContext.Provider
      value={{
        exams,
        attempts,
        isHydrated,
        toggleExamStatus,
        setExamStatus,
        updateQuestion,
        updatePassage,
        addExam,
        submitAttempt,
        getExamById,
        getAttemptById,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
