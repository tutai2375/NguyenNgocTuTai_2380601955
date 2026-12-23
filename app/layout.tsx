import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/components/providers/app-provider';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TOEIC Studio — Quản lý & Luyện thi TOEIC Reading',
  description:
    'Nền tảng quản lý đề thi TOEIC Reading chuẩn 100 câu, nhập đề từ Word (.docx) kiểm tra thẻ định dạng, thống kê kết quả và thi thử trực tuyến cho sinh viên.',
  openGraph: {
    title: 'TOEIC Studio — Quản lý & Luyện thi TOEIC Reading',
    description:
      'Nền tảng quản lý đề thi TOEIC Reading chuẩn 100 câu, nhập đề từ Word (.docx), phân tích thống kê và giao diện thi tối ưu cho thiết bị di động.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TOEIC Studio — Quản lý & Luyện thi TOEIC Reading',
    description:
      'Nền tảng quản lý đề thi TOEIC Reading chuẩn 100 câu, nhập đề từ Word (.docx), phân tích thống kê và giao diện thi tối ưu cho thiết bị di động.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      className={`${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <body className="font-sans bg-background text-on-background min-h-screen" suppressHydrationWarning>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
