'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ClipboardList,
  Clock,
  HelpCircle,
  History,
  ListOrdered,
  Monitor,
  Search,
  User,
  UserCircle2,
} from 'lucide-react';
import { MobileFrame } from './mobile-frame';
import { useApp } from '@/components/providers/app-provider';
import { STUDENT_PROFILE } from '@/lib/seed-data';
import { cn } from '@/lib/utils';

type StatusFilter = 'all' | 'open' | 'done';
type BottomTab = 'exams' | 'history' | 'profile';

function formatDurationVN(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m} phút ${String(s).padStart(2, '0')} giây`;
}

export function StudentHomeView() {
  const { exams, attempts } = useApp();
  const [bottomTab, setBottomTab] = useState<BottomTab>('exams');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const openExams = useMemo(
    () => exams.filter((e) => e.status === 'published'),
    [exams]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredOpenExams = useMemo(() => {
    if (statusFilter === 'done') return [];
    return openExams.filter((e) =>
      !normalizedQuery ? true : e.title.toLowerCase().includes(normalizedQuery)
    );
  }, [openExams, statusFilter, normalizedQuery]);

  const filteredAttempts = useMemo(() => {
    if (statusFilter === 'open') return [];
    return attempts.filter((a) =>
      !normalizedQuery
        ? true
        : a.examTitle.toLowerCase().includes(normalizedQuery)
    );
  }, [attempts, statusFilter, normalizedQuery]);

  return (
    <MobileFrame>
      <div className="flex-1 flex flex-col gap-4 p-4 pb-24">
        {/* Top Greeting Header */}
        <header className="flex items-center justify-between gap-3 pt-1">
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold text-on-surface leading-7 tracking-tight">
              Xin chào, Sinh viên
            </h1>
            <p className="text-[12px] text-on-surface-variant">
              Sẵn sàng thi TOEIC Reading
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBottomTab('profile')}
            aria-label="Tài khoản sinh viên"
            className="w-11 h-11 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-primary shadow-xs shrink-0 hover:bg-primary-container transition-colors"
          >
            <User className="w-5 h-5" />
          </button>
        </header>

        {bottomTab === 'exams' && (
          <>
            {/* Gradient Banner */}
            <section
              className="rounded-2xl bg-gradient-to-r from-primary to-interactive text-on-primary p-4 shadow-xs flex items-center justify-between gap-3"
              aria-label="Thông tin kỳ thi"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-[12px] font-semibold opacity-90">
                  Học kỳ 1 · Khoa Ngoại ngữ
                </span>
                <p className="text-[15px] font-semibold leading-snug">
                  Bài thi TOEIC Reading chuẩn · 100 câu · 75 phút
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <HelpCircle className="w-6 h-6" />
              </div>
            </section>

            {/* Search & Filter Tabs */}
            <div className="flex flex-col gap-3">
              <div className="relative">
                <Search className="w-5 h-5 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm đề thi..."
                  aria-label="Tìm kiếm đề thi"
                  className="w-full min-h-[44px] pl-11 pr-4 py-2 rounded-2xl border border-outline-variant bg-surface text-on-surface text-[14px] placeholder:text-on-surface-variant focus:outline-none focus:border-interactive focus:ring-2 focus:ring-interactive/20"
                />
              </div>

              <div
                className="flex items-center gap-2 overflow-x-auto pb-0.5"
                role="tablist"
                aria-label="Lọc trạng thái đề thi"
              >
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'open', label: 'Đang mở thi' },
                    { id: 'done', label: 'Đã hoàn thành' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === tab.id}
                    onClick={() => setStatusFilter(tab.id)}
                    className={cn(
                      'px-4 py-2 min-h-[36px] rounded-full text-[13px] font-semibold shrink-0 transition-colors whitespace-nowrap',
                      statusFilter === tab.id
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface'
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Vertical Exam Cards */}
            <main className="flex flex-col gap-4">
              {filteredOpenExams.map((exam) => (
                <article
                  key={exam.id}
                  className="bg-surface border border-outline-variant rounded-2xl p-4 shadow-xs flex flex-col gap-3"
                >
                  <header className="flex items-start justify-between gap-2">
                    <h2 className="text-[16px] font-semibold text-on-surface leading-snug">
                      {exam.title}
                    </h2>
                    <span className="text-[12px] font-semibold text-on-success-container shrink-0 whitespace-nowrap">
                      Đang mở thi
                    </span>
                  </header>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-on-surface-variant text-[12px] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{exam.durationMinutes} phút</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ListOrdered className="w-4 h-4" />
                      <span>{exam.totalQuestions} câu hỏi (Part 5, 6, 7)</span>
                    </span>
                  </div>

                  <Link
                    href={`/student/exam/${exam.id}`}
                    className="w-full min-h-[44px] rounded-xl bg-primary text-on-primary text-[14px] font-semibold flex items-center justify-center hover:bg-interactive transition-colors"
                  >
                    Bắt đầu làm bài
                  </Link>
                </article>
              ))}

              {filteredAttempts.map((attempt) => (
                <article
                  key={attempt.id}
                  className="bg-surface border border-outline-variant rounded-2xl p-4 shadow-xs flex flex-col gap-3"
                >
                  <header className="flex items-start justify-between gap-2">
                    <h2 className="text-[16px] font-semibold text-on-surface leading-snug">
                      {attempt.examTitle}
                    </h2>
                    <span className="text-[12px] font-semibold text-on-interactive-container shrink-0 tabular-nums whitespace-nowrap">
                      {attempt.correctCount}/{attempt.totalQuestions} câu đúng
                    </span>
                  </header>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-on-surface-variant text-[12px] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{formatDurationVN(attempt.durationSeconds)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ListOrdered className="w-4 h-4" />
                      <span>Đã hoàn thành</span>
                    </span>
                  </div>

                  <Link
                    href={`/student/result/${attempt.id}`}
                    className="w-full min-h-[44px] rounded-xl bg-surface border border-outline-variant text-on-surface text-[14px] font-semibold flex items-center justify-center hover:bg-surface-variant transition-colors"
                  >
                    Xem kết quả
                  </Link>
                </article>
              ))}

              {filteredOpenExams.length === 0 && filteredAttempts.length === 0 && (
                <div className="bg-surface border border-outline-variant rounded-2xl p-8 text-center">
                  <p className="text-[14px] text-on-surface-variant">
                    Chưa có đề thi nào phù hợp với bộ lọc hiện tại.
                  </p>
                </div>
              )}
            </main>
          </>
        )}

        {bottomTab === 'history' && (
          <section className="flex flex-col gap-3" aria-label="Lịch sử làm bài">
            <h2 className="text-[16px] font-semibold text-on-surface">
              Lịch sử bài thi đã nộp ({attempts.length})
            </h2>
            {attempts.length === 0 ? (
              <div className="bg-surface border border-outline-variant rounded-2xl p-8 text-center text-[14px] text-on-surface-variant">
                Bạn chưa hoàn thành bài thi nào.
              </div>
            ) : (
              attempts.map((attempt) => (
                <article
                  key={attempt.id}
                  className="bg-surface border border-outline-variant rounded-2xl p-4 shadow-xs flex flex-col gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-[15px] font-semibold text-on-surface">
                        {attempt.examTitle}
                      </h3>
                      <p className="text-[12px] text-on-surface-variant tabular-nums">
                        {attempt.submittedAt}
                      </p>
                    </div>
                    <span className="text-[15px] font-bold text-on-success-container tabular-nums">
                      {attempt.correctCount}/{attempt.totalQuestions}
                    </span>
                  </div>
                  <p className="text-[12px] text-on-surface-variant tabular-nums">
                    Đúng {attempt.correctCount} · Sai {attempt.wrongCount} · Bỏ qua {attempt.skippedCount} · {formatDurationVN(attempt.durationSeconds)}
                  </p>
                  <Link
                    href={`/student/result/${attempt.id}`}
                    className="w-full min-h-[40px] rounded-xl bg-primary-container text-on-primary-container text-[13px] font-semibold flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors"
                  >
                    Xem chi tiết &amp; Giải thích
                  </Link>
                </article>
              ))
            )}
          </section>
        )}

        {bottomTab === 'profile' && (
          <section className="flex flex-col gap-4" aria-label="Thông tin cá nhân">
            <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-xs flex flex-col items-center text-center gap-2">
              <div className="w-16 h-16 rounded-full bg-primary-container text-primary flex items-center justify-center">
                <UserCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-[18px] font-semibold text-on-surface mt-1">
                {STUDENT_PROFILE.fullName}
              </h2>
              <p className="text-[13px] text-on-surface-variant tabular-nums">
                MSSV: {STUDENT_PROFILE.studentId} · Lớp {STUDENT_PROFILE.className}
              </p>
              <p className="text-[12px] text-on-surface-variant">
                {STUDENT_PROFILE.faculty}
              </p>
            </div>

            <div className="bg-surface border border-outline-variant rounded-2xl p-4 shadow-xs grid grid-cols-2 gap-3 text-center tabular-nums">
              <div className="p-3 rounded-xl bg-background">
                <p className="text-[22px] font-bold text-primary">
                  {attempts.length}
                </p>
                <p className="text-[12px] text-on-surface-variant">Bài đã nộp</p>
              </div>
              <div className="p-3 rounded-xl bg-background">
                <p className="text-[22px] font-bold text-on-success-container">
                  {attempts.length > 0
                    ? Math.round(
                        attempts.reduce((s, a) => s + a.correctCount, 0) /
                          attempts.length
                      )
                    : 0}
                </p>
                <p className="text-[12px] text-on-surface-variant">Điểm TB</p>
              </div>
            </div>

            <Link
              href="/"
              className="w-full min-h-[44px] rounded-xl bg-primary text-on-primary text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-interactive transition-colors"
            >
              <Monitor className="w-4 h-4" />
              <span>Chuyển về Cổng Giảng viên</span>
            </Link>
          </section>
        )}
      </div>

      {/* Bottom 3-tab Navigation Bar */}
      <nav
        className="sticky bottom-0 inset-x-0 z-20 bg-surface border-t border-outline-variant h-16 px-4 grid grid-cols-3 items-center sm:rounded-b-[28px]"
        aria-label="Điều hướng ứng dụng"
      >
        <button
          type="button"
          onClick={() => setBottomTab('exams')}
          className={cn(
            'flex flex-col items-center justify-center gap-0.5 text-[12px] transition-colors h-full',
            bottomTab === 'exams'
              ? 'text-primary font-semibold'
              : 'text-on-surface-variant font-medium'
          )}
        >
          <ClipboardList className="w-5 h-5" />
          <span>Đề thi</span>
        </button>

        <button
          type="button"
          onClick={() => setBottomTab('history')}
          className={cn(
            'flex flex-col items-center justify-center gap-0.5 text-[12px] transition-colors h-full',
            bottomTab === 'history'
              ? 'text-primary font-semibold'
              : 'text-on-surface-variant font-medium'
          )}
        >
          <History className="w-5 h-5" />
          <span>Lịch sử</span>
        </button>

        <button
          type="button"
          onClick={() => setBottomTab('profile')}
          className={cn(
            'flex flex-col items-center justify-center gap-0.5 text-[12px] transition-colors h-full',
            bottomTab === 'profile'
              ? 'text-primary font-semibold'
              : 'text-on-surface-variant font-medium'
          )}
        >
          <UserCircle2 className="w-5 h-5" />
          <span>Cá nhân</span>
        </button>
      </nav>
    </MobileFrame>
  );
}
