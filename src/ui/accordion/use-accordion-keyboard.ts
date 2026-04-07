import { useCallback } from 'react';
import { AccordionItem } from './accordion';

interface UseAccordionKeyboardProps {
  items: AccordionItem[];
  onFocusPanel: (panelId: string) => void;
  onTogglePanel: (panelId: string) => void;
}

export const useAccordionKeyboard = ({
  items,
  onFocusPanel,
  onTogglePanel,
}: UseAccordionKeyboardProps) => {
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      const { key, target } = event;

      // Only handle keyboard navigation for accordion headers
      if (!(target instanceof HTMLElement) || !target.dataset.accordionHeader) {
        return;
      }

      // Extract panel ID from the target's ID
      const targetId = target.id;
      const currentPanelId = targetId.replace('accordion-header-', '');
      const currentIndex = items.findIndex(item => item.id === currentPanelId);

      if (currentIndex === -1) {
        return;
      }

      let nextIndex = currentIndex;
      let shouldPreventDefault = true;

      switch (key) {
        case 'ArrowDown':
          // Navigate to next panel, wrap to first if at end
          nextIndex = currentIndex === items.length - 1 ? 0 : currentIndex + 1;
          break;
        case 'ArrowUp':
          // Navigate to previous panel, wrap to last if at beginning
          nextIndex = currentIndex === 0 ? items.length - 1 : currentIndex - 1;
          break;
        case 'Home':
          // Navigate to first panel
          nextIndex = 0;
          break;
        case 'End':
          // Navigate to last panel
          nextIndex = items.length - 1;
          break;
        case 'Enter':
        case ' ':
          // Toggle current panel (handled in AccordionPanel, but we prevent default)
          onTogglePanel(currentPanelId);
          break;
        default:
          shouldPreventDefault = false;
      }

      if (shouldPreventDefault) {
        event.preventDefault();
      }

      // Focus new panel if navigation occurred
      if (nextIndex !== currentIndex && (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End')) {
        const nextPanelId = items[nextIndex].id;
        onFocusPanel(nextPanelId);
      }
    },
    [items, onFocusPanel, onTogglePanel]
  );

  return {
    handleKeyDown,
  };
};