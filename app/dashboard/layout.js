import React from 'react';
import Sidebar from '@/components/Sidebar';
import { WakeGlyph } from '@/components/ui/background-ascii-wake';

export const metadata = {
  title: 'Dashboard - FaceGuard',
  description: 'FaceGuard Attendance System Dashboard',
};

export default function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-[#090a15] text-[#cbd5e1] font-sans relative">
      <WakeGlyph className="pointer-events-none fixed inset-0 z-0 text-[#47b6e3]/35" />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(56,189,248,0.12),transparent)]" />
      <Sidebar />
      <main className="flex-1 flex flex-col min-h-screen relative">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 pt-20 lg:pt-8">
          <div className="max-w-[1400px] mx-auto w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
