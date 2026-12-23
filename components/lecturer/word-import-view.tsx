'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  FileText,
  RefreshCw,
  Save,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { LecturerShell } from './lecturer-shell';
import {
  createValidDemoValidation,
  DEMO_INVALID_VALIDATION,
  parseAndValidateDocx,
} from '@/lib/docx-parser';
import { useApp } from '@/components/providers/app-provider';
import type { DocxValidationResult } from '@/lib/types';
import { cn } from '@/lib/utils';

const TAG_GUIDE = [
  {
    tag: '[2386400700_Q]',
    desc: 'Nội dung câu hỏi và 4 đáp án (A, B, C, D)',
  },
  {
    tag: '[2386400700_ANS]',
    desc: 'Đáp án đúng',
  },
  {
    tag: '[2386400700_HINT]',
    desc: 'Gợi ý / giải thích câu trả lời',
  },
  {
    tag: '[2386400700_SHUFFLE_Q]',
    desc: 'Cho phép hoán vị thứ tự câu hỏi',
  },
  {
    tag: '[2386400700_SHUFFLE_A]',
    desc: 'Cho phép hoán vị đáp án',
  },
];

export function WordImportView() {
  const router = useRouter();
  const { exams, addExam } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [shuffleQ, setShuffleQ] = useState(true);
  const [shuffleA, setShuffleA] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [result, setResult] = useState<DocxValidationResult>(
    DEMO_INVALID_VALIDATION
  );
  const [savedExamId, setSavedExamId] = useState<string | null>(null);

  const handleFilePicked = async (file: File) => {
    setSelectedFile(file);
    setSavedExamId(null);
    setIsChecking(true);
    try {
      const nextIdx = exams.length + 1;
      const validation = await parseAndValidateDocx(
        file,
        shuffleQ,
        shuffleA,
        nextIdx
      );
      setResult(validation);
    } finally {
      setIsChecking(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFilePicked(file);
    }
  };

  const handleRunValidation = async () => {
    setSavedExamId(null);
    if (selectedFile) {
      await handleFilePicked(selectedFile);
      return;
    }
    // Re-check current demo mode
    setIsChecking(true);
    window.setTimeout(() => {
      setIsChecking(false);
      if (result.isValid) {
        setResult(createValidDemoValidation(shuffleQ, shuffleA, exams.length + 1));
      } else {
        setResult(DEMO_INVALID_VALIDATION);
      }
    }, 280);
  };

  const handleLoadValidDemo = () => {
    setSelectedFile(null);
    setSavedExamId(null);
    setResult(createValidDemoValidation(shuffleQ, shuffleA, exams.length + 1));
  };

  const handleLoadInvalidDemo = () => {
    setSelectedFile(null);
    setSavedExamId(null);
    setResult(DEMO_INVALID_VALIDATION);
  };

  const handleSaveToDatabase = () => {
    if (!result.isValid || !result.parsedExam) return;
    const created = addExam({
      ...result.parsedExam,
      shuffleQuestions: shuffleQ,
      shuffleAnswers: shuffleA,
    });
    setSavedExamId(created.id);
  };

  return (
    <LecturerShell>
      {/* Heading */}
      <div>
        <h1 className="text-[24px] font-bold text-on-surface tracking-tight leading-8">
          Nhập đề thi từ file Word (.docx) &amp; Kiểm tra lỗi định dạng Tags
        </h1>
        <p className="text-[14px] text-on-surface-variant mt-1">
          Hệ thống tự động phân tích cấu trúc 100 câu TOEIC Reading và kiểm tra tính hợp lệ của toàn bộ thẻ định dạng trước khi lưu.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Upload & Tag reference */}
        <section
          className="lg:col-span-5 flex flex-col gap-5"
          aria-label="Tải file và cấu hình"
        >
          <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col gap-5">
            {/* Drag and drop zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={cn(
                'border-2 border-dashed rounded-xl p-6 text-center flex flex-col items-center gap-3 transition-colors',
                isDragging
                  ? 'border-primary bg-primary-container'
                  : 'border-interactive bg-interactive-container'
              )}
            >
              <div className="w-12 h-12 rounded-full bg-surface text-interactive flex items-center justify-center shadow-xs">
                <Upload className="w-6 h-6" />
              </div>
              <p className="text-[14px] font-medium text-on-surface leading-relaxed max-w-xs">
                Kéo thả file Word (.docx) đề TOEIC Reading vào đây hoặc chọn từ máy tính
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".docx"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    void handleFilePicked(file);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-lg bg-surface border border-outline-variant text-interactive text-[13px] font-semibold hover:bg-surface-variant transition-colors"
              >
                Chọn tệp .docx
              </button>
            </div>

            {/* Active file indicator */}
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-background border border-outline-variant">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-5 h-5 text-interactive shrink-0" />
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-on-surface truncate">
                    {result.fileName}
                  </p>
                  <p className="text-[12px] text-on-surface-variant tabular-nums">
                    {result.fileSizeLabel} · {result.checkedAtLabel}
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  'text-[12px] font-semibold shrink-0 tabular-nums',
                  result.isValid
                    ? 'text-on-success-container'
                    : 'text-on-error-container'
                )}
              >
                {result.isValid ? 'Hợp lệ' : `${result.errors.length} lỗi`}
              </span>
            </div>

            {/* Quick demo loader */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadInvalidDemo}
                className={cn(
                  'flex-1 px-3 py-2 rounded-lg text-[12px] font-semibold border transition-colors whitespace-nowrap',
                  !result.isValid && !selectedFile
                    ? 'bg-error-container border-error/40 text-on-error-container'
                    : 'bg-surface border-outline-variant text-on-surface-variant hover:bg-surface-variant'
                )}
              >
                Mẫu lỗi (4 lỗi)
              </button>
              <button
                type="button"
                onClick={handleLoadValidDemo}
                className={cn(
                  'flex-1 px-3 py-2 rounded-lg text-[12px] font-semibold border transition-colors whitespace-nowrap',
                  result.isValid && !selectedFile
                    ? 'bg-success-container border-success/40 text-on-success-container'
                    : 'bg-surface border-outline-variant text-on-surface-variant hover:bg-surface-variant'
                )}
              >
                Mẫu chuẩn (100 câu)
              </button>
            </div>

            {/* Shuffle options */}
            <div className="flex flex-col gap-3 pt-4 border-t border-outline-variant">
              <h2 className="text-[14px] font-semibold text-on-surface">
                Tùy chọn phân tích đề thi
              </h2>
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-[14px] text-on-surface">
                  Xử lý hoán vị câu hỏi
                </span>
                <input
                  type="checkbox"
                  checked={shuffleQ}
                  onChange={(e) => setShuffleQ(e.target.checked)}
                  className="h-5 w-5 rounded border-outline text-interactive focus:ring-interactive accent-[#2563EB]"
                />
              </label>
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-[14px] text-on-surface">
                  Xử lý hoán vị đáp án (A, B, C, D)
                </span>
                <input
                  type="checkbox"
                  checked={shuffleA}
                  onChange={(e) => setShuffleA(e.target.checked)}
                  className="h-5 w-5 rounded border-outline text-interactive focus:ring-interactive accent-[#2563EB]"
                />
              </label>
            </div>

            {/* Validate button */}
            <button
              type="button"
              onClick={handleRunValidation}
              disabled={isChecking}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl bg-primary text-on-primary hover:bg-interactive transition-colors text-[14px] font-semibold disabled:opacity-60"
            >
              <ClipboardCheck className="w-5 h-5" />
              <span>
                {isChecking ? 'Đang kiểm tra...' : 'Kiểm tra & Nhập đề thi'}
              </span>
            </button>
          </div>

          {/* Required Tags Reference Card */}
          <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-primary shrink-0" />
              <h2 className="text-[15px] font-semibold text-on-surface">
                Cấu trúc thẻ (Tags) bắt buộc theo Mã SV
              </h2>
            </div>

            <ul className="flex flex-col gap-2.5">
              {TAG_GUIDE.map((item) => (
                <li
                  key={item.tag}
                  className="p-3 rounded-lg bg-background border border-outline-variant"
                >
                  <span className="font-mono text-[12px] font-semibold text-primary block">
                    {item.tag}
                  </span>
                  <span className="text-[12px] text-on-surface-variant block mt-0.5">
                    {item.desc}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Right column: Validation results */}
        <section
          className="lg:col-span-7 bg-surface border border-outline-variant rounded-xl p-6 shadow-xs flex flex-col gap-5"
          aria-label="Kết quả kiểm tra hợp lệ"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[18px] font-semibold text-on-surface">
              Bảng kiểm tra hợp lệ &amp; Báo lỗi
            </h2>
            <span
              role="status"
              className={cn(
                'inline-flex items-center gap-1.5 text-[12px] font-semibold tabular-nums',
                result.isValid
                  ? 'text-on-success-container'
                  : 'text-on-error-container'
              )}
            >
              {result.isValid ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Hợp lệ ({result.parsedQuestionsCount} câu)</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4" />
                  <span>Không hợp lệ ({result.errors.length} lỗi)</span>
                </>
              )}
            </span>
          </div>

          {/* Alert banner */}
          {result.isValid ? (
            <div
              role="status"
              className="bg-success-container border border-success/50 rounded-xl p-4 flex items-start gap-3"
            >
              <CheckCircle2 className="w-6 h-6 text-on-success-container shrink-0 mt-0.5" />
              <div>
                <p className="text-[14px] font-semibold text-on-success-container">
                  Tất cả {result.parsedQuestionsCount} câu hỏi đạt chuẩn thẻ định dạng — Sẵn sàng lưu vào CSDL.
                </p>
                <p className="text-[12px] text-on-success-container/90 mt-1">
                  Đề thi sẽ được lưu ở trạng thái Bản nháp để giảng viên rà soát lần cuối trước khi xuất bản cho sinh viên.
                </p>
              </div>
            </div>
          ) : (
            <div
              role="alert"
              className="bg-error-container border border-error/50 rounded-xl p-4 flex items-start gap-3"
            >
              <ShieldAlert className="w-6 h-6 text-on-error-container shrink-0 mt-0.5" />
              <div>
                <p className="text-[14px] font-semibold text-on-error-container">
                  Phát hiện {result.errors.length} lỗi định dạng — Đã hủy bỏ toàn bộ, không lưu vào CSDL. Vui lòng sửa file Word và tải lên lại.
                </p>
                <p className="text-[12px] text-on-error-container/90 mt-1">
                  Hệ thống áp dụng nguyên tắc toàn vẹn dữ liệu: tất cả 100 câu hỏi phải đạt chuẩn mới được phép lưu.
                </p>
              </div>
            </div>
          )}

          {/* Error list OR Success summary */}
          {!result.isValid ? (
            <div className="flex flex-col gap-3">
              {result.errors.map((err) => (
                <div
                  key={err.id}
                  className="p-4 rounded-xl border border-outline-variant bg-background flex items-start gap-3"
                >
                  <span className="px-2.5 py-1 rounded-lg bg-error-container text-on-error-container text-[12px] font-semibold shrink-0 tabular-nums">
                    {err.label}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-on-surface">
                      {err.title}
                    </p>
                    <p className="text-[12px] text-on-surface-variant mt-1">
                      {err.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
              <div className="p-4 rounded-xl border border-outline-variant bg-background">
                <p className="text-[12px] font-medium text-on-surface-variant">
                  Part 5 (Câu độc lập)
                </p>
                <p className="text-[22px] font-bold text-on-surface mt-1">
                  30 / 30 câu
                </p>
                <p className="text-[12px] text-on-success-container mt-0.5 font-medium">
                  Đạt chuẩn
                </p>
              </div>
              <div className="p-4 rounded-xl border border-outline-variant bg-background">
                <p className="text-[12px] font-medium text-on-surface-variant">
                  Part 6 (Đoạn văn)
                </p>
                <p className="text-[22px] font-bold text-on-surface mt-1">
                  16 / 16 câu
                </p>
                <p className="text-[12px] text-on-success-container mt-0.5 font-medium">
                  Đạt chuẩn
                </p>
              </div>
              <div className="p-4 rounded-xl border border-outline-variant bg-background">
                <p className="text-[12px] font-medium text-on-surface-variant">
                  Part 7 (Đọc hiểu)
                </p>
                <p className="text-[22px] font-bold text-on-surface mt-1">
                  54 / 54 câu
                </p>
                <p className="text-[12px] text-on-success-container mt-0.5 font-medium">
                  Đạt chuẩn
                </p>
              </div>
            </div>
          )}

          {savedExamId && (
            <div className="p-4 rounded-xl bg-primary-container border border-interactive/30 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] font-semibold text-on-primary-container">
                Đã lưu đề thi mới vào hệ thống thành công!
              </p>
              <button
                type="button"
                onClick={() => router.push(`/exams/${savedExamId}`)}
                className="px-3.5 py-2 rounded-lg bg-primary text-on-primary text-[12px] font-semibold hover:bg-interactive transition-colors whitespace-nowrap"
              >
                Mở xem trước &amp; Sửa
              </button>
            </div>
          )}

          {/* Bottom actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-outline-variant">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-surface border border-outline-variant text-on-surface hover:bg-surface-variant transition-colors text-[14px] font-semibold"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Tải lại file mới</span>
            </button>

            <button
              type="button"
              disabled={!result.isValid || Boolean(savedExamId)}
              onClick={handleSaveToDatabase}
              className={cn(
                'inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-[14px] font-semibold transition-colors',
                result.isValid && !savedExamId
                  ? 'bg-success-solid text-on-success-solid hover:opacity-95'
                  : 'bg-neutral-container text-on-neutral-container opacity-60 cursor-not-allowed'
              )}
            >
              <Save className="w-4 h-4" />
              <span>{savedExamId ? 'Đã lưu vào CSDL' : 'Lưu vào CSDL'}</span>
            </button>
          </div>
        </section>
      </div>
    </LecturerShell>
  );
}
