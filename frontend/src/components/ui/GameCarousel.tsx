import React, { useRef, useState, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';

interface GameCarouselProps {
  children: React.ReactNode;
  className?: string;
}

export default function GameCarousel({ children, className = '' }: GameCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [isScrollable, setIsScrollable] = useState(false);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    
    setIsScrollable(scrollWidth > clientWidth + 8);

    if (scrollLeft > 20 && !hasScrolled) {
      setHasScrolled(true);
    }
  };

  useEffect(() => {
    checkScroll();
    const timeout = setTimeout(checkScroll, 100);
    window.addEventListener('resize', checkScroll);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener('resize', checkScroll);
    };
  }, [children]);

  const handleScrollNext = () => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: 240, behavior: 'smooth' });
  };

  return (
    <div className="relative group">
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className={`overflow-x-auto hide-scrollbar snap-x snap-mandatory ${className}`}
        style={{ scrollBehavior: 'smooth' }}
      >
        {children}
      </div>

      {isScrollable && !hasScrolled && (
        <button
          type="button"
          onClick={handleScrollNext}
          aria-label="Scroll more games"
          className="absolute right-1 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-[#0d111a]/90 border border-white/15 text-white/80 hover:text-white flex items-center justify-center shadow-md backdrop-blur-sm md:hidden cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
