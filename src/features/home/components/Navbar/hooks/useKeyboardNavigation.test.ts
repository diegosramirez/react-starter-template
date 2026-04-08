import '@testing-library/jest-dom';

import { act, renderHook } from '@testing-library/react-hooks';

import { useKeyboardNavigation } from './useKeyboardNavigation';

// Mock document methods
const mockAddEventListener = jest.fn();
const mockRemoveEventListener = jest.fn();
const mockQuerySelectorAll = jest.fn();
const mockFocus = jest.fn();

describe('useKeyboardNavigation', () => {
  beforeEach(() => {
    mockAddEventListener.mockClear();
    mockRemoveEventListener.mockClear();
    mockQuerySelectorAll.mockClear();
    mockFocus.mockClear();

    document.addEventListener = mockAddEventListener;
    document.removeEventListener = mockRemoveEventListener;

    // Mock body style
    Object.defineProperty(document, 'body', {
      value: { style: {} },
      writable: true,
    });

    // Mock active element
    Object.defineProperty(document, 'activeElement', {
      value: { focus: mockFocus },
      writable: true,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('adds ESC key event listener when isOpen is true', () => {
    const onClose = jest.fn();

    renderHook(() =>
      useKeyboardNavigation({
        isOpen: true,
        onClose,
        trapFocus: false,
      }),
    );

    expect(mockAddEventListener).toHaveBeenCalledWith('keydown', expect.any(Function));
  });

  it('removes event listeners when isOpen changes to false', () => {
    const onClose = jest.fn();

    const { rerender } = renderHook(
      ({ isOpen }) =>
        useKeyboardNavigation({
          isOpen,
          onClose,
          trapFocus: false,
        }),
      {
        initialProps: { isOpen: true },
      },
    );

    rerender({ isOpen: false });

    expect(mockRemoveEventListener).toHaveBeenCalledWith('keydown', expect.any(Function));
  });

  it('calls onClose when ESC key is pressed and isOpen is true', () => {
    const onClose = jest.fn();

    renderHook(() =>
      useKeyboardNavigation({
        isOpen: true,
        onClose,
        trapFocus: false,
      }),
    );

    const keydownHandler = mockAddEventListener.mock.calls.find(call => call[0] === 'keydown')?.[1];

    act(() => {
      keydownHandler?.({ key: 'Escape', preventDefault: jest.fn() });
    });

    expect(onClose).toHaveBeenCalled();
  });

  it('does not call onClose when ESC is pressed but isOpen is false', () => {
    const onClose = jest.fn();

    renderHook(() =>
      useKeyboardNavigation({
        isOpen: false,
        onClose,
        trapFocus: false,
      }),
    );

    const keydownHandler = mockAddEventListener.mock.calls.find(call => call[0] === 'keydown')?.[1];

    act(() => {
      keydownHandler?.({ key: 'Escape', preventDefault: jest.fn() });
    });

    expect(onClose).not.toHaveBeenCalled();
  });

  it('ignores non-ESC key presses', () => {
    const onClose = jest.fn();

    renderHook(() =>
      useKeyboardNavigation({
        isOpen: true,
        onClose,
        trapFocus: false,
      }),
    );

    const keydownHandler = mockAddEventListener.mock.calls.find(call => call[0] === 'keydown')?.[1];

    act(() => {
      keydownHandler?.({ key: 'Enter', preventDefault: jest.fn() });
    });

    expect(onClose).not.toHaveBeenCalled();
  });

  it('adds focus trap event listener when trapFocus is true', () => {
    const onClose = jest.fn();

    renderHook(() =>
      useKeyboardNavigation({
        isOpen: true,
        onClose,
        trapFocus: true,
      }),
    );

    // Should add two event listeners - one for ESC and one for focus trap
    expect(mockAddEventListener).toHaveBeenCalledTimes(2);
  });

  it('handles Tab key for focus trapping', () => {
    const onClose = jest.fn();
    const mockFirstElement = { focus: mockFocus };
    const mockLastElement = { focus: mockFocus };

    mockQuerySelectorAll.mockReturnValue([mockFirstElement, mockLastElement]);

    const { result } = renderHook(() =>
      useKeyboardNavigation({
        isOpen: true,
        onClose,
        trapFocus: true,
      }),
    );

    // Set up container ref
    const mockContainer = {
      querySelectorAll: mockQuerySelectorAll,
    };
    Object.defineProperty(result.current.containerRef, 'current', {
      value: mockContainer,
    });

    const focusTrapHandler = mockAddEventListener.mock.calls.find(
      call => call[0] === 'keydown' && call[1].toString().includes('Tab'),
    )?.[1];

    // Mock activeElement being the last element
    Object.defineProperty(document, 'activeElement', {
      value: mockLastElement,
    });

    act(() => {
      focusTrapHandler?.({
        key: 'Tab',
        shiftKey: false,
        preventDefault: jest.fn(),
      });
    });

    expect(mockFirstElement.focus).toHaveBeenCalled();
  });

  it('handles Shift+Tab key for reverse focus trapping', () => {
    const onClose = jest.fn();
    const mockFirstElement = { focus: mockFocus };
    const mockLastElement = { focus: mockFocus };

    mockQuerySelectorAll.mockReturnValue([mockFirstElement, mockLastElement]);

    const { result } = renderHook(() =>
      useKeyboardNavigation({
        isOpen: true,
        onClose,
        trapFocus: true,
      }),
    );

    // Set up container ref
    const mockContainer = {
      querySelectorAll: mockQuerySelectorAll,
    };
    Object.defineProperty(result.current.containerRef, 'current', {
      value: mockContainer,
    });

    const focusTrapHandler = mockAddEventListener.mock.calls.find(call => call[0] === 'keydown')?.[1];

    // Mock activeElement being the first element
    Object.defineProperty(document, 'activeElement', {
      value: mockFirstElement,
    });

    act(() => {
      focusTrapHandler?.({
        key: 'Tab',
        shiftKey: true,
        preventDefault: jest.fn(),
      });
    });

    expect(mockLastElement.focus).toHaveBeenCalled();
  });

  it('stores and restores focus correctly', () => {
    const onClose = jest.fn();
    const mockPreviousElement = { focus: mockFocus };

    Object.defineProperty(document, 'activeElement', {
      value: mockPreviousElement,
    });

    const { rerender } = renderHook(
      ({ isOpen }) =>
        useKeyboardNavigation({
          isOpen,
          onClose,
          trapFocus: true,
        }),
      {
        initialProps: { isOpen: false },
      },
    );

    // Open - should store current focus
    rerender({ isOpen: true });

    // Close - should restore focus
    rerender({ isOpen: false });

    expect(mockPreviousElement.focus).toHaveBeenCalled();
  });

  it('focuses first focusable element when drawer opens with focus trap', () => {
    const onClose = jest.fn();
    const mockFirstElement = { focus: mockFocus };

    const { result } = renderHook(() =>
      useKeyboardNavigation({
        isOpen: true,
        onClose,
        trapFocus: true,
      }),
    );

    // Mock querySelector to return first focusable element
    const mockContainer = {
      querySelector: jest.fn().mockReturnValue(mockFirstElement),
      querySelectorAll: mockQuerySelectorAll,
    };

    act(() => {
      Object.defineProperty(result.current.containerRef, 'current', {
        value: mockContainer,
      });
    });

    expect(mockFirstElement.focus).toHaveBeenCalled();
  });

  it('returns containerRef', () => {
    const onClose = jest.fn();

    const { result } = renderHook(() =>
      useKeyboardNavigation({
        isOpen: true,
        onClose,
        trapFocus: false,
      }),
    );

    expect(result.current).toHaveProperty('containerRef');
    expect(result.current.containerRef).toHaveProperty('current');
  });
});
