import { useCallback, useEffect, useState } from 'react';

import type { Breakpoint, UseViewportResult } from '../types';

const BREAKPOINTS = {
  mobile: 768,
  tablet: 1024,
} as const;

const getBreakpoint = (width: number): Breakpoint => {
  if (width < BREAKPOINTS.mobile) return 'mobile';
  if (width < BREAKPOINTS.tablet) return 'tablet';
  return 'desktop';
};

const getInitialBreakpoint = (): Breakpoint => {
  // Handle SSR - default to desktop to prevent hydration mismatch
  if (typeof window === 'undefined') {
    return 'desktop';
  }
  return getBreakpoint(window.innerWidth);
};

export const useViewport = (): UseViewportResult => {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>(getInitialBreakpoint);

  const handleResize = useCallback(() => {
    const width = window.innerWidth;
    const newBreakpoint = getBreakpoint(width);
    setBreakpoint(newBreakpoint);
  }, []);

  useEffect(() => {
    // Update breakpoint after client-side hydration
    if (typeof window !== 'undefined') {
      handleResize();
    }

    // Debounced resize handler to improve performance
    let timeoutId: NodeJS.Timeout;
    const debouncedHandleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleResize, 150);
    };

    window.addEventListener('resize', debouncedHandleResize);

    return () => {
      window.removeEventListener('resize', debouncedHandleResize);
      clearTimeout(timeoutId);
    };
  }, [handleResize]);

  return {
    breakpoint,
    isMobile: breakpoint === 'mobile',
    isTablet: breakpoint === 'tablet',
    isDesktop: breakpoint === 'desktop',
  };
};
