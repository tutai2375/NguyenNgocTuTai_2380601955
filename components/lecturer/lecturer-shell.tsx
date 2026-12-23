'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  FileUp,
  FolderOpen,
  GraduationCap,
  Menu,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import { LECTURER_PROFILE } from '@/lib/seed-data';
import { cn } from '@/lib/utils';

interface LecturerShellProps {
  children: React.ReactNode;
  globalSearch?: string;
  onGlobalSearchChange?: (value: string) => void;
}

const NAV_ITEMS = [
  { href: '/', label: 'Quản lý đề thi', icon: FolderOpen },
  { href: '/import', label: 'Nhập đề từ Word', icon: FileUp },
  { href: '/analytics', label: 'Thống kê & Phân tích', icon: BarChart3 },
];

export function LecturerShell({
  children,
  globalSearch = '',
  onGlobalSearchChange,
}: LecturerShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Brand header */}
        <div className="h-16 px-6 border-b border-outline-variant flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[16px] font-semibold text-primary block leading-tight truncate whitespace-nowrap">
                TOEIC Studio
              </span>
              <span className="text-[12px] font-medium text-on-surface-variant block leading-tight whitespace-nowrap">
                Cổng Giảng viên
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-variant"
            aria-label="Đóng menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="p-4 flex flex-col gap-1" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-3 rounded-xl text-[14px] transition-colors whitespace-nowrap shrink-0',
                  isActive
                    ? 'bg-primary-container text-on-primary-container font-semibold'
                    : 'text-on-surface-variant hover:bg-surface-variant hover:text-on-surface font-medium'
                )}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer info + quick switch to Student mobile portal */}
      <div className="p-4 border-t border-outline-variant flex flex-col gap-3">
        <Link
          href="/student"
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-interactive-container text-on-interactive-container hover:bg-primary hover:text-on-primary transition-colors text-[13px] font-semibold whitespace-nowrap"
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>Chế độ Sinh viên</span>
        </Link>

        <div className="bg-background rounded-xl p-3 border border-outline-variant">
          <p className="text-[12px] font-semibold text-on-surface-variant">
            {LECTURER_PROFILE.semester}
          </p>
          <p className="text-[12px] text-on-surface mt-1">
            {LECTURER_PROFILE.faculty}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-surface border-r border-outline-variant sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile drawer sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-on-surface/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-surface border-r border-outline-variant h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-surface border-b border-outline-variant px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 flex-1 max-w-md min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-variant shrink-0"
              aria-label="Mở menu điều hướng"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative w-full">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => onGlobalSearchChange?.(e.target.value)}
                placeholder="Tìm kiếm nhanh đề thi, mã học phần..."
                aria-label="Tìm kiếm nhanh"
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-outline-variant bg-background text-on-surface text-[14px] placeholder:text-on-surface-variant focus:outline-none focus:border-interactive focus:ring-2 focus:ring-interactive/20 transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden sm:block">
              <p className="text-[14px] font-semibold text-on-surface leading-tight">
                {LECTURER_PROFILE.fullName}
              </p>
              <p className="text-[12px] text-on-surface-variant leading-tight">
                {LECTURER_PROFILE.role}
              </p>
            </div>
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-outline-variant shrink-0 bg-surface-variant">
              <Image
                src={LECTURER_PROFILE.avatarUrl}
                alt={`Ảnh đại diện ${LECTURER_PROFILE.fullName}`}
                fill
                sizes="40px"
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-8 flex flex-col gap-6 max-w-[1200px] w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
