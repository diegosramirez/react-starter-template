import { useCallback, useRef } from 'react';

interface UseKeyboardNavigationProps {
  itemCount: number;
  onToggle: (id: string) => void;
  items: Array<{ id: string }>;
}

export function useKeyboardNavigation({ itemCount, onToggle, items }: UseKeyboardNavigationProps) {
  const headerRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const setHeaderRef = useCallback(
    (index: number) => (ref: HTMLButtonElement | null) => {
      headerRefs.current[index] = ref;
    },
    [],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent, currentIndex: number) => {
      const { key } = event;

      switch (key) {
        case 'Enter':
        case ' ': // Space key
          event.preventDefault();
          onToggle(items[currentIndex].id);
          break;

        case 'ArrowDown': {
          event.preventDefault();
          const nextIndex = currentIndex === itemCount - 1 ? 0 : currentIndex + 1;
          headerRefs.current[nextIndex]?.focus();
          break;
        }

        case 'ArrowUp': {
          event.preventDefault();
          const prevIndex = currentIndex === 0 ? itemCount - 1 : currentIndex - 1;
          headerRefs.current[prevIndex]?.focus();
          break;
        }

        case 'Home':
          event.preventDefault();
          headerRefs.current[0]?.focus();
          break;

        case 'End':
          event.preventDefault();
          headerRefs.current[itemCount - 1]?.focus();
          break;

        default:
          // Do nothing for other keys
          break;
      }
    },
    [itemCount, onToggle, items],
  );

  return {
    setHeaderRef,
    handleKeyDown,
  };
}
