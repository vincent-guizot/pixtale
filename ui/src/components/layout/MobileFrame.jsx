'use client';

import { useState, useEffect } from 'react';
import { Wifi } from 'lucide-react';

export function MobileFrame({ children }) {
  const [time, setTime] = useState('9:41');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen w-full bg-[#0a0f16] flex items-center justify-center p-0 sm:py-6 sm:px-4 antialiased selection:bg-[var(--color-orange)] selection:text-white relative overflow-hidden">
      {/* Ambient background lighting on desktop */}
      <div className="hidden sm:block absolute -top-48 left-1/2 -translate-x-1/2 w-[620px] h-[620px] bg-[var(--color-blue)]/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="hidden sm:block absolute -bottom-48 left-1/2 -translate-x-1/2 w-[520px] h-[520px] bg-[var(--color-orange)]/15 rounded-full blur-[140px] pointer-events-none" />

      {/* Subtle desktop branding pill */}
      <div className="hidden lg:flex fixed top-6 left-8 items-center gap-3 text-xs font-medium text-slate-400 bg-white/5 border border-white/10 px-4 py-2 rounded-full backdrop-blur-md shadow-lg pointer-events-none">
        <span className="h-2 w-2 rounded-full bg-[var(--color-orange)] animate-pulse" />
        <span>PixTale Mobile Experience</span>
      </div>

      {/* Centered Mobile Phone Shell */}
      <div className="relative w-full h-[100dvh] sm:w-[412px] sm:h-[860px] sm:max-h-[92vh] sm:rounded-[48px] sm:border-[10px] sm:border-[#1e2430] sm:ring-1 sm:ring-white/10 sm:shadow-[0_25px_70px_-15px_rgba(0,0,0,0.8),0_0_50px_rgba(246,107,14,0.12)] bg-white overflow-hidden flex flex-col">
        {/* Physical side buttons mockup on desktop */}
        <div className="hidden sm:block absolute -left-[14px] top-24 w-[4px] h-8 bg-[#2e3748] rounded-l-md pointer-events-none" />
        <div className="hidden sm:block absolute -left-[14px] top-36 w-[4px] h-12 bg-[#2e3748] rounded-l-md pointer-events-none" />
        <div className="hidden sm:block absolute -left-[14px] top-52 w-[4px] h-12 bg-[#2e3748] rounded-l-md pointer-events-none" />
        <div className="hidden sm:block absolute -right-[14px] top-32 w-[4px] h-14 bg-[#2e3748] rounded-r-md pointer-events-none" />

        {/* Top Status Bar with Dynamic Island (desktop only mockup) */}
        <div className="hidden sm:flex shrink-0 h-9 bg-white px-6 items-center justify-between text-neutral-900 select-none z-50 text-xs font-semibold border-b border-gray-100">
          {/* Mock Time */}
          <span className="w-12 tracking-tight text-neutral-800">{time}</span>

          {/* Dynamic Island Pill */}
          <div className="h-5 w-24 bg-black rounded-full flex items-center justify-between px-2.5">
            <span className="h-2 w-2 rounded-full bg-[#1c1c1e] ring-1 ring-[#2c2c2e]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#003366]/70" />
          </div>

          {/* Network & Battery Status */}
          <div className="w-12 flex items-center justify-end gap-1.5 text-neutral-800">
            {/* Cellular Bars */}
            <div className="flex items-end gap-0.5 h-3">
              <span className="w-0.5 h-1 bg-neutral-800 rounded-full" />
              <span className="w-0.5 h-1.5 bg-neutral-800 rounded-full" />
              <span className="w-0.5 h-2 bg-neutral-800 rounded-full" />
              <span className="w-0.5 h-2.5 bg-neutral-800 rounded-full" />
            </div>
            <Wifi className="h-3 w-3" />
            <div className="flex items-center gap-0.5">
              <div className="h-2.5 w-4 border border-neutral-800 rounded-[2px] p-0.5 flex items-center">
                <div className="h-full w-full bg-neutral-800 rounded-[1px]" />
              </div>
            </div>
          </div>
        </div>

        {/* Inner Mobile App Content */}
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--color-offwhite)] relative">
          {children}
        </div>

        {/* Bottom Phone Home Indicator */}
        <div className="hidden sm:flex h-5 shrink-0 bg-white items-center justify-center select-none z-50 border-t border-transparent">
          <div className="w-32 h-1 bg-neutral-300 rounded-full" />
        </div>
      </div>
    </div>
  );
}
