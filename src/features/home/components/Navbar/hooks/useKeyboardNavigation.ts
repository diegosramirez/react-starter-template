import { useCallback, useEffect, useRef } from 'react';

import type { UseKeyboardNavigationProps } from '../types';

export const useKeyboardNavigation = ({ isOpen, onClose, trapFocus = false }: UseKeyboardNavigationProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  // Handle ESC key press
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        event.preventDefault();
        onClose();
      }
    },
    [isOpen, onClose],
  );

  // Handle focus trap
  const handleFocusTrap = useCallback(
    (event: KeyboardEvent) => {
      if (!trapFocus || !isOpen || !containerRef.current) {
        return;
      }

      if (event.key !== 'Tab') {
        return;
      }

      const focusableElements = containerRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey) {
        // Shift + Tab - moving backwards
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement?.focus();
        }
      } else {
        // Tab - moving forwards
        if (document.activeElement === lastElement) {
          event.preventDefault();
          firstElement?.focus();
        }
      }
    },
    [trapFocus, isOpen],
  );

  // Store and restore focus
  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;

      // Focus first focusable element when drawer opens
      if (containerRef.current && trapFocus) {
        const firstFocusable = containerRef.current.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        firstFocusable?.focus();
      }
    } else if (previousActiveElement.current) {
      // Restore focus when drawer closes
      previousActiveElement.current.focus();
      previousActiveElement.current = null;
    }
  }, [isOpen, trapFocus]);

  // Add event listeners
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      if (trapFocus) {
        document.addEventListener('keydown', handleFocusTrap);
      }
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (trapFocus) {
        document.removeEventListener('keydown', handleFocusTrap);
      }
    };
  }, [isOpen, handleKeyDown, handleFocusTrap, trapFocus]);

  return {
    containerRef,
  };
};
