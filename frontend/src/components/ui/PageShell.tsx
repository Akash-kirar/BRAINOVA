import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
  size?: 'default' | 'narrow';
}

/**
 * Shared responsive container across all primary tabs and internal sub-pages.
 * Ensures identical max-width, gutters, and alignment at mobile, tablet, and desktop.
 */
export function PageContainer({ children, className = '', size = 'default' }: PageContainerProps) {
  const maxWidthClass = size === 'narrow' ? 'max-w-3xl' : 'max-w-5xl';
  return (
    <div className={`w-full ${maxWidthClass} mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}

interface SubPageHeaderProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  rightSlot?: React.ReactNode;
  size?: 'default' | 'narrow';
  className?: string;
}

/**
 * Consistent sticky header for internal sub-pages and full-screen modals.
 */
export function SubPageHeader({
  title,
  subtitle,
  onBack,
  rightSlot,
  size = 'default',
  className = '',
}: SubPageHeaderProps) {
  return (
    <header className={`sticky top-0 z-20 bg-[#07090e]/95 backdrop-blur-md border-b border-white/[0.06] shrink-0 ${className}`}>
      <PageContainer size={size} className="py-3.5 sm:py-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-10 h-10 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] flex items-center justify-center text-white transition-colors shrink-0 cursor-pointer active:scale-95"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex-1 min-w-0 text-center">
          <h1 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">{title}</h1>
          {subtitle && (
            <p className="text-[11px] sm:text-xs text-white/50 truncate">{subtitle}</p>
          )}
        </div>

        <div className="w-10 shrink-0 flex items-center justify-end">
          {rightSlot}
        </div>
      </PageContainer>
    </header>
  );
}
