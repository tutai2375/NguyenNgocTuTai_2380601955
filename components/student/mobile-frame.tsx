'use client';

import React from 'react';
import Link from 'next/link';
import { Monitor } from 'lucide-react';

interface MobileFrameProps {
  children: React.ReactNode;
  showDesktopReturn?: boolean;
}

export function MobileFrame({
  children,
  showDesktopReturn = true,
}: MobileFrameProps) {
  return (
    <div className="min-h-screen bg-[#E2E8F0]/55 sm:py-6 flex flex-col items-center">
      {showDesktopReturn && (
        <div className="hidden sm:flex w-full max-w-[460px] mb-3 items-center justify-between px-1">
          <span className="text-[12px] font-medium text-on-surface-variant">
            TOEIC Studio · Giao diện Sinh viên (Mobile)
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary hover:underline"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Về Cổng Giảng viên</span>
          </Link>
        </div>
      )}

      <div className="w-full sm:max-w-[460px] min-h-screen sm:min-h-[calc(100vh-4.5rem)] bg-background sm:border sm:border-outline-variant sm:rounded-[28px] sm:shadow-sm flex flex-col relative overflow-x-clip">
        {children}
      </div>
    </div>
  );
}
