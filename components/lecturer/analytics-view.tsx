'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Download } from 'lucide-react';
import { LecturerShell } from './lecturer-shell';
import { useApp } from '@/components/providers/app-provider';
import { cn } from '@/lib/utils';

interface AnalyticsViewProps {
  initialExamId?: string;
}

const BAR_COLORS: Record<string, string> = {
  default: '#BFDBFE',
  interactive: '#2563EB',
  primary: '#1E3A8A',
  success: '#10B981',
};

export function AnalyticsView({ initialExamId }: AnalyticsViewProps) {
  const { exams } = useApp();
  const [selectedId, setSelectedId] = useState(
    initialExamId && exams.some((e) => e.id === initialExamId)
      ? initialExamId
      : exams[0]?.id ?? 'toeic-01'
  );
  const [exportedMsg, setExportedMsg] = useState<string | null>(null);

  const selectedExam = useMemo(
    () => exams.find((e) => e.id === selectedId) ?? exams[0],
    [exams, selectedId]
  );

  const stats = selectedExam.analytics;

  const handleExportCsv = () => {
    const headers = ['Hạng', 'Câu hỏi', 'Part', 'Số lượt sai', 'Tổng lượt thi', 'Tỷ lệ sai (%)', 'Đáp án hay chọn nhầm'];
    const rows = stats.topMissed.map((m) => [
      `#${m.rank}`,
      `Câu ${m.questionNumber}`,
      `Part ${m.part}`,
      m.wrongCount,
      m.totalAttempts,
      m.wrongRate,
      `(${m.mostCommonWrong})`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `thong-ke-${selectedExam.code.toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportedMsg(`Đã xuất báo cáo CSV cho "${selectedExam.title}".`);
    window.setTimeout(() => setExportedMsg(null), 3000);
  };

  return (
    <LecturerShell>
      {/* Header & controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-on-surface tracking-tight leading-8">
            Thống kê &amp; Phân tích kết quả
          </h1>
          <p className="text-[14px] text-on-surface-variant mt-1">
            Đánh giá mức độ phân hóa câu hỏi và tỷ lệ hoàn thành bài thi của sinh viên.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Chọn đề thi để xem thống kê"
            value={selectedExam.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-outline-variant bg-surface text-on-surface text-[14px] font-medium focus:outline-none focus:border-interactive focus:ring-2 focus:ring-interactive/20"
          >
            {exams.map((exam) => (
              <option key={exam.id} value={exam.id}>
                {exam.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-surface border border-outline-variant text-on-surface hover:bg-surface-variant text-[14px] font-semibold transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Xuất báo cáo</span>
          </button>
        </div>
      </div>

      {exportedMsg && (
        <div
          role="status"
          className="rounded-xl bg-success-container border border-success/40 px-4 py-3 text-[13px] font-medium text-on-success-container flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{exportedMsg}</span>
        </div>
      )}

      {/* 4 KPI cards */}
      <section
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
        aria-label="Chỉ số kết quả"
      >
        <article className="bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col justify-between gap-2">
          <span className="text-[14px] font-medium text-on-surface-variant">
            Tổng lượt làm bài
          </span>
          <p className="text-[36px] leading-[44px] font-bold text-on-surface tabular-nums">
            {stats.totalAttempts}
          </p>
          <span className="text-[12px] text-on-surface-variant">
            {stats.sessionLabel}
          </span>
        </article>

        <article className="bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col justify-between gap-2">
          <span className="text-[14px] font-medium text-on-surface-variant">
            Điểm trung bình
          </span>
          <p className="text-[36px] leading-[44px] font-bold text-primary tabular-nums">
            {stats.averageScore}{' '}
            <span className="text-[18px] text-on-surface-variant font-normal">
              / 100
            </span>
          </p>
          <span className="text-[12px] text-on-success-container font-medium tabular-nums">
            Cao nhất: {stats.highestScore} / 100
          </span>
        </article>

        <article className="bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col justify-between gap-2">
          <span className="text-[14px] font-medium text-on-surface-variant">
            Tỷ lệ nộp đúng giờ
          </span>
          <p className="text-[36px] leading-[44px] font-bold text-on-success-container tabular-nums">
            {stats.onTimeRate}%
          </p>
          <span className="text-[12px] text-on-surface-variant tabular-nums">
            {stats.onTimeCount} / {stats.totalAttempts} sinh viên
          </span>
        </article>

        <article className="bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col justify-between gap-2">
          <span className="text-[14px] font-medium text-on-surface-variant">
            Số câu bỏ qua TB
          </span>
          <p className="text-[36px] leading-[44px] font-bold text-on-warning-container tabular-nums">
            {stats.avgSkipped}
          </p>
          <span className="text-[12px] text-on-surface-variant">
            Tập trung ở Part 7
          </span>
        </article>
      </section>

      {/* Charts Row */}
      <section
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        aria-label="Biểu đồ phân tích"
      >
        {/* Recharts Score Distribution Histogram */}
        <div className="lg:col-span-6 bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col gap-5">
          <div>
            <h2 className="text-[16px] font-semibold text-on-surface">
              Phân bố điểm số sinh viên
            </h2>
            <p className="text-[12px] text-on-surface-variant mt-0.5">
              Số lượng sinh viên theo từng khoảng điểm (thang 100)
            </p>
          </div>

          <div className="h-56 w-full tabular-nums">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.distribution}
                margin={{ top: 10, right: 8, left: -24, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="range"
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                  tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    fontSize: '13px',
                  }}
                  formatter={(value: unknown) => [`${String(value)} sinh viên`, 'Số lượng']}
                  labelFormatter={(label: unknown) => `Khoảng điểm ${String(label)}`}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {stats.distribution.map((entry, idx) => (
                    <Cell
                      key={`cell-${idx}`}
                      fill={BAR_COLORS[entry.highlight ?? 'default']}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stacked Horizontal Part Breakdown */}
        <div className="lg:col-span-6 bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-on-surface">
                Tỷ lệ Đúng / Sai / Bỏ qua theo Part 5, 6, 7
              </h2>
              <p className="text-[12px] text-on-surface-variant mt-0.5 tabular-nums">
                Tổng hợp trên {stats.totalAttempts} bài thi đã nộp
              </p>
            </div>
            <div className="flex items-center gap-3 text-[12px] font-medium">
              <span className="inline-flex items-center gap-1.5 text-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-success" />
                Đúng
              </span>
              <span className="inline-flex items-center gap-1.5 text-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-error" />
                Sai
              </span>
              <span className="inline-flex items-center gap-1.5 text-on-surface">
                <span className="w-2.5 h-2.5 rounded-full bg-neutral" />
                Bỏ qua
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-5 tabular-nums">
            {stats.partBreakdown.map((item) => (
              <div key={item.part} className="flex flex-col gap-1.5">
                <div className="flex flex-wrap justify-between gap-2 text-[13px]">
                  <span className="text-on-surface font-semibold">
                    Part {item.part} ({item.totalQuestions} câu)
                  </span>
                  <span className="text-on-surface-variant">
                    Đúng {item.correctPct}% · Sai {item.wrongPct}% · Bỏ qua {item.skippedPct}%
                  </span>
                </div>
                <div className="h-4 w-full rounded-full overflow-hidden flex bg-neutral-container">
                  <div
                    className="bg-success h-full transition-all duration-300"
                    style={{ width: `${item.correctPct}%` }}
                  />
                  <div
                    className="bg-error h-full transition-all duration-300"
                    style={{ width: `${item.wrongPct}%` }}
                  />
                  <div
                    className="bg-neutral h-full transition-all duration-300"
                    style={{ width: `${item.skippedPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Missed Questions Table */}
      <section
        className="flex flex-col gap-3"
        aria-label="Top câu hỏi nhiều sinh viên làm sai nhất"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[18px] font-semibold text-on-surface">
            Top câu hỏi nhiều sinh viên làm sai nhất
          </h2>
          <span className="text-[12px] text-on-surface-variant tabular-nums">
            Hiển thị {stats.topMissed.length} câu có tỷ lệ sai cao nhất
          </span>
        </div>

        <div className="w-full bg-surface border border-outline-variant rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead className="bg-surface-variant border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant">
                    Hạng
                  </th>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant">
                    Câu &amp; Phần
                  </th>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant">
                    Trích đoạn câu hỏi
                  </th>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant">
                    Số lượt làm sai
                  </th>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant">
                    Tỷ lệ sai
                  </th>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant">
                    Hay chọn nhầm
                  </th>
                  <th className="px-4 py-3 text-[12px] font-semibold text-on-surface-variant text-right">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant tabular-nums">
                {stats.topMissed.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-10 text-center text-[14px] text-on-surface-variant"
                    >
                      Chưa có dữ liệu bài nộp cho đề thi này.
                    </td>
                  </tr>
                ) : (
                  stats.topMissed.map((row) => (
                    <tr
                      key={row.questionNumber}
                      className="hover:bg-background/70 transition-colors"
                    >
                      <td
                        className={cn(
                          'px-4 py-3.5 text-[14px] font-semibold',
                          row.rank <= 2
                            ? 'text-on-error-container'
                            : 'text-on-warning-container'
                        )}
                      >
                        #{row.rank}
                      </td>
                      <td className="px-4 py-3.5 text-[14px] font-semibold text-on-surface whitespace-nowrap">
                        Câu {row.questionNumber} · Part {row.part}
                      </td>
                      <td className="px-4 py-3.5 text-[14px] text-on-surface-variant max-w-xs truncate">
                        {row.excerpt}
                      </td>
                      <td className="px-4 py-3.5 text-[14px] text-on-surface whitespace-nowrap">
                        {row.wrongCount} / {row.totalAttempts}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-24 h-2 rounded-full bg-error-container overflow-hidden shrink-0">
                            <div
                              className="h-full bg-error"
                              style={{ width: `${Math.min(100, row.wrongRate)}%` }}
                            />
                          </div>
                          <span className="text-[13px] font-semibold text-on-error-container whitespace-nowrap">
                            {row.wrongRate.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[13px] font-semibold text-on-error-container whitespace-nowrap">
                        Đáp án ({row.mostCommonWrong})
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <Link
                          href={`/exams/${selectedExam.id}?q=${row.questionNumber}`}
                          className="text-[13px] font-semibold text-interactive hover:underline"
                        >
                          Xem chi tiết
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </LecturerShell>
  );
}
