'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowUpDown,
  BarChart3,
  CheckCircle2,
  Eye,
  FileText,
  Filter,
  LineChart,
  Plus,
  Shuffle,
  Users,
} from 'lucide-react';
import { LecturerShell } from './lecturer-shell';
import { useApp } from '@/components/providers/app-provider';
import { cn } from '@/lib/utils';

export function ExamListView() {
  const { exams, toggleExamStatus } = useApp();
  const [globalSearch, setGlobalSearch] = useState('');
  const [localFilter, setLocalFilter] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const query = (localFilter || globalSearch).trim().toLowerCase();

  const filteredExams = useMemo(() => {
    if (!query) return exams;
    return exams.filter(
      (exam) =>
        exam.title.toLowerCase().includes(query) ||
        exam.code.toLowerCase().includes(query)
    );
  }, [exams, query]);

  const kpis = useMemo(() => {
    const totalExams = exams.length;
    const publishedCount = exams.filter((e) => e.status === 'published').length;
    const totalAttempts = exams.reduce((acc, e) => acc + e.attemptsCount, 0);
    const activeWithScores = exams.filter((e) => e.attemptsCount > 0);
    const avgScore =
      activeWithScores.length > 0
        ? (
            activeWithScores.reduce(
              (acc, e) => acc + e.averageScore * e.attemptsCount,
              0
            ) / totalAttempts
          ).toFixed(1)
        : '0.0';
    const avgPassRate =
      activeWithScores.length > 0
        ? (
            activeWithScores.reduce((acc, e) => acc + e.passRate, 0) /
            activeWithScores.length
          ).toFixed(1)
        : '0.0';

    return {
      totalExams,
      publishedCount,
      totalAttempts,
      avgScore,
      avgPassRate,
    };
  }, [exams]);

  const handleToggle = (id: string, title: string, currentlyPublished: boolean) => {
    toggleExamStatus(id);
    setToastMsg(
      currentlyPublished
        ? `Đã chuyển "${title}" về trạng thái Bản nháp.`
        : `Đã xuất bản ca thi "${title}" lên ứng dụng Sinh viên.`
    );
    window.setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <LecturerShell
      globalSearch={globalSearch}
      onGlobalSearchChange={setGlobalSearch}
    >
      {/* Header & actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[24px] font-bold text-on-surface tracking-tight leading-8">
            Quản lý Đề thi TOEIC Reading
          </h1>
          <p className="text-[14px] text-on-surface-variant mt-1">
            Quản lý ngân hàng đề chuẩn 100 câu – 75 phút, cấu hình hoán vị và xuất bản ca thi cho sinh viên.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Filter className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={localFilter}
              onChange={(e) => setLocalFilter(e.target.value)}
              placeholder="Lọc theo tên đề thi..."
              aria-label="Lọc danh sách đề thi"
              className="w-full pl-9 pr-3 py-2.5 min-h-[44px] rounded-xl border border-outline-variant bg-surface text-on-surface text-[14px] focus:outline-none focus:border-interactive focus:ring-2 focus:ring-interactive/20"
            />
          </div>

          <Link
            href="/import"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-interactive text-on-interactive hover:bg-primary transition-colors text-[14px] font-semibold whitespace-nowrap shrink-0"
          >
            <Plus className="w-5 h-5" />
            <span>Nhập file Word (.docx)</span>
          </Link>
        </div>
      </div>

      {/* Inline status toast */}
      {toastMsg && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-success-container border border-success/30 px-4 py-3 text-[13px] font-medium text-on-success-container flex items-center gap-2"
          role="status"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </motion.div>
      )}

      {/* 4 KPI cards */}
      <section
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
        aria-label="Chỉ số tổng quan"
      >
        <article className="bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-medium text-on-surface-variant">
              Tổng số đề thi
            </h2>
            <span className="w-9 h-9 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </span>
          </header>
          <div>
            <p className="text-[36px] leading-[44px] font-bold text-on-surface tabular-nums tracking-tight">
              {kpis.totalExams}
            </p>
            <p className="text-[12px] text-on-surface-variant mt-1">
              Bộ đề 100 câu chuẩn
            </p>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-medium text-on-surface-variant">
              Đề đang mở thi
            </h2>
            <span className="w-9 h-9 rounded-lg bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </span>
          </header>
          <div>
            <p className="text-[36px] leading-[44px] font-bold text-on-surface tabular-nums tracking-tight">
              {kpis.publishedCount}
            </p>
            <p className="text-[12px] text-on-success-container mt-1 font-medium">
              Sẵn sàng trên ứng dụng
            </p>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-medium text-on-surface-variant">
              Tổng lượt làm bài
            </h2>
            <span className="w-9 h-9 rounded-lg bg-interactive-container text-on-interactive-container flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </span>
          </header>
          <div>
            <p className="text-[36px] leading-[44px] font-bold text-on-surface tabular-nums tracking-tight">
              {kpis.totalAttempts}
            </p>
            <p className="text-[12px] text-on-surface-variant mt-1">
              Sinh viên đã nộp bài
            </p>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-medium text-on-surface-variant">
              Điểm trung bình
            </h2>
            <span className="w-9 h-9 rounded-lg bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
              <LineChart className="w-5 h-5" />
            </span>
          </header>
          <div>
            <p className="text-[36px] leading-[44px] font-bold text-on-surface tabular-nums tracking-tight">
              {kpis.avgScore}{' '}
              <span className="text-[18px] text-on-surface-variant font-normal">
                / 100
              </span>
            </p>
            <p className="text-[12px] text-on-surface-variant mt-1 tabular-nums">
              Tỷ lệ đạt chuẩn: {kpis.avgPassRate}%
            </p>
          </div>
        </article>
      </section>

      {/* Exams data table */}
      <section aria-label="Danh sách đề thi">
        <div className="w-full bg-surface border border-outline-variant rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[880px]">
              <thead className="bg-surface-variant border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant">
                    Tên đề thi
                  </th>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant">
                    Cấu trúc
                  </th>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant">
                    Thời gian
                  </th>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant">
                    Hoán vị
                  </th>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant">
                    Trạng thái
                  </th>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant">
                    Xuất bản ca thi
                  </th>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant text-right">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredExams.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-[14px] text-on-surface-variant"
                    >
                      Không tìm thấy đề thi nào phù hợp với từ khóa &ldquo;{query}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  filteredExams.map((exam) => {
                    const isPublished = exam.status === 'published';
                    return (
                      <tr
                        key={exam.id}
                        className="hover:bg-background/70 transition-colors"
                      >
                        <td className="px-4 py-4">
                          <Link
                            href={`/exams/${exam.id}`}
                            className="text-[14px] font-semibold text-on-surface hover:text-interactive transition-colors block"
                          >
                            {exam.title}
                          </Link>
                          <p className="text-[12px] text-on-surface-variant mt-0.5 tabular-nums">
                            {exam.code} · Cập nhật: {exam.updatedAt}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-[14px] text-on-surface whitespace-nowrap tabular-nums">
                          {exam.totalQuestions} câu · Part 5, 6, 7
                        </td>

                        <td className="px-4 py-4 text-[14px] text-on-surface whitespace-nowrap tabular-nums">
                          {exam.durationMinutes} phút
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-medium text-on-primary-container">
                            {exam.shuffleQuestions && (
                              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                <Shuffle className="w-3.5 h-3.5" />
                                <span>Câu hỏi</span>
                              </span>
                            )}
                            {exam.shuffleAnswers && (
                              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                <ArrowUpDown className="w-3.5 h-3.5" />
                                <span>Đáp án</span>
                              </span>
                            )}
                            {!exam.shuffleQuestions && !exam.shuffleAnswers && (
                              <span className="text-on-surface-variant">
                                Cố định
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 text-[12px] font-semibold',
                              isPublished
                                ? 'text-on-success-container'
                                : 'text-on-neutral-container'
                            )}
                          >
                            <span
                              className={cn(
                                'w-1.5 h-1.5 rounded-full',
                                isPublished ? 'bg-success' : 'bg-neutral'
                              )}
                              aria-hidden="true"
                            />
                            {isPublished ? 'Đang mở thi' : 'Bản nháp'}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isPublished}
                            aria-label={`Xuất bản ca thi ${exam.title}`}
                            onClick={() =>
                              handleToggle(exam.id, exam.title, isPublished)
                            }
                            className={cn(
                              'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-interactive/40',
                              isPublished
                                ? 'bg-success'
                                : 'bg-neutral-container border border-outline'
                            )}
                          >
                            <span
                              className={cn(
                                'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-surface shadow-sm transition-transform mt-[1px] ml-[1px]',
                                isPublished
                                  ? 'translate-x-5'
                                  : 'translate-x-0'
                              )}
                            />
                          </button>
                        </td>

                        <td className="px-4 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              href={`/exams/${exam.id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-outline-variant bg-surface text-on-surface hover:bg-surface-variant text-[12px] font-semibold transition-colors whitespace-nowrap"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Xem trước &amp; Sửa</span>
                            </Link>
                            <Link
                              href={`/analytics?exam=${exam.id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-outline-variant bg-surface text-interactive hover:bg-interactive-container text-[12px] font-semibold transition-colors whitespace-nowrap"
                            >
                              <BarChart3 className="w-3.5 h-3.5" />
                              <span>Thống kê</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </LecturerShell>
  );
}
