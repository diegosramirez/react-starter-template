import '@testing-library/jest-dom';

import { act, renderHook } from '@testing-library/react-hooks';

import { useViewport } from './useViewport';

// Mock window.innerWidth
const mockInnerWidth = (width: number) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
};

// Mock window.addEventListener and removeEventListener
const mockAddEventListener = jest.fn();
const mockRemoveEventListener = jest.fn();

describe('useViewport', () => {
  beforeEach(() => {
    mockAddEventListener.mockClear();
    mockRemoveEventListener.mockClear();

    Object.defineProperty(window, 'addEventListener', {
      value: mockAddEventListener,
    });

    Object.defineProperty(window, 'removeEventListener', {
      value: mockRemoveEventListener,
    });

    // Default to desktop width
    mockInnerWidth(1200);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns desktop breakpoint for large screens', () => {
    mockInnerWidth(1200);
    const { result } = renderHook(() => useViewport());

    expect(result.current.breakpoint).toBe('desktop');
    expect(result.current.isDesktop).toBe(true);
    expect(result.current.isMobile).toBe(false);
    expect(result.current.isTablet).toBe(false);
  });

  it('returns tablet breakpoint for medium screens', () => {
    mockInnerWidth(800);
    const { result } = renderHook(() => useViewport());

    act(() => {
      // Trigger the resize handler
      const resizeHandler = mockAddEventListener.mock.calls.find(call => call[0] === 'resize')?.[1];
      if (resizeHandler) {
        resizeHandler();
      }
    });

    expect(result.current.breakpoint).toBe('tablet');
    expect(result.current.isTablet).toBe(true);
    expect(result.current.isMobile).toBe(false);
    expect(result.current.isDesktop).toBe(false);
  });

  it('returns mobile breakpoint for small screens', () => {
    mockInnerWidth(400);
    const { result } = renderHook(() => useViewport());

    act(() => {
      // Trigger the resize handler
      const resizeHandler = mockAddEventListener.mock.calls.find(call => call[0] === 'resize')?.[1];
      if (resizeHandler) {
        resizeHandler();
      }
    });

    expect(result.current.breakpoint).toBe('mobile');
    expect(result.current.isMobile).toBe(true);
    expect(result.current.isTablet).toBe(false);
    expect(result.current.isDesktop).toBe(false);
  });

  it('adds and removes event listeners properly', () => {
    const { unmount } = renderHook(() => useViewport());

    expect(mockAddEventListener).toHaveBeenCalledWith('resize', expect.any(Function));

    unmount();

    expect(mockRemoveEventListener).toHaveBeenCalledWith('resize', expect.any(Function));
  });

  it('debounces resize events', done => {
    jest.useFakeTimers();

    const { result } = renderHook(() => useViewport());

    const resizeHandler = mockAddEventListener.mock.calls.find(call => call[0] === 'resize')?.[1];

    // Simulate multiple rapid resize events
    act(() => {
      mockInnerWidth(500);
      resizeHandler?.();
      mockInnerWidth(600);
      resizeHandler?.();
      mockInnerWidth(700);
      resizeHandler?.();
    });

    // Should still be at initial breakpoint due to debouncing
    expect(result.current.breakpoint).toBe('desktop');

    // Fast-forward past debounce delay
    act(() => {
      jest.advanceTimersByTime(150);
    });

    // Now should have updated to latest breakpoint
    setTimeout(() => {
      expect(result.current.breakpoint).toBe('mobile');
      done();
    }, 0);

    jest.useRealTimers();
  });

  it('handles SSR environment gracefully', () => {
    // Mock window as undefined (SSR environment)
    const originalWindow = global.window;
    // @ts-ignore
    delete global.window;

    const { result } = renderHook(() => useViewport());

    // Should default to desktop in SSR
    expect(result.current.breakpoint).toBe('desktop');
    expect(result.current.isDesktop).toBe(true);

    // Restore window
    global.window = originalWindow;
  });

  it('handles edge case breakpoint values correctly', () => {
    const testCases = [
      { width: 767, expected: 'mobile' },
      { width: 768, expected: 'tablet' },
      { width: 1023, expected: 'tablet' },
      { width: 1024, expected: 'desktop' },
    ];

    testCases.forEach(({ width, expected }) => {
      mockInnerWidth(width);
      const { result } = renderHook(() => useViewport());

      act(() => {
        const resizeHandler = mockAddEventListener.mock.calls.find(call => call[0] === 'resize')?.[1];
        if (resizeHandler) {
          resizeHandler();
        }
      });

      expect(result.current.breakpoint).toBe(expected);
    });
  });
});
