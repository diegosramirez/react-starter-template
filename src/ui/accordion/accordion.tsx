import React, { useState, useRef, useEffect, ReactNode } from 'react';
import { useAccordionKeyboard } from './use-accordion-keyboard';
import { AccordionPanel } from './accordion-panel';

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  defaultExpanded?: string;
  className?: string;
  onPanelChange?: (expandedId: string | null) => void;
}

export const Accordion: React.FC<AccordionProps> = ({
  items = [],
  defaultExpanded,
  className = '',
  onPanelChange,
}) => {
  const [expandedPanelId, setExpandedPanelId] = useState<string | null>(
    defaultExpanded || null
  );
  const accordionRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  // Validate defaultExpanded prop
  useEffect(() => {
    if (defaultExpanded && !items.find(item => item.id === defaultExpanded)) {
      console.warn(
        `Accordion: defaultExpanded panel ID "${defaultExpanded}" not found in items array`
      );
    }
  }, [defaultExpanded, items]);

  const handlePanelToggle = (panelId: string) => {
    const newExpandedId = expandedPanelId === panelId ? null : panelId;
    setExpandedPanelId(newExpandedId);
    onPanelChange?.(newExpandedId);
  };

  const handleFocusPanel = (panelId: string) => {
    const panelElement = panelRefs.current.get(panelId);
    if (panelElement) {
      panelElement.focus();
    }
  };

  const setPanelRef = (panelId: string, element: HTMLButtonElement | null) => {
    if (element) {
      panelRefs.current.set(panelId, element);
    } else {
      panelRefs.current.delete(panelId);
    }
  };

  const { handleKeyDown } = useAccordionKeyboard({
    items,
    onFocusPanel: handleFocusPanel,
    onTogglePanel: handlePanelToggle,
  });

  // Handle empty data gracefully
  if (!items || items.length === 0) {
    return (
      <div
        className={`accordion accordion--empty ${className}`.trim()}
        role="region"
        aria-label="Accordion"
      >
        <p className="accordion__empty-message">No accordion items to display</p>
      </div>
    );
  }

  return (
    <div
      ref={accordionRef}
      className={`accordion ${className}`.trim()}
      onKeyDown={handleKeyDown}
      role="region"
      aria-label="Accordion"
    >
      {items.map((item, index) => (
        <AccordionPanel
          key={item.id}
          item={item}
          isExpanded={expandedPanelId === item.id}
          onToggle={() => handlePanelToggle(item.id)}
          setPanelRef={setPanelRef}
          index={index}
        />
      ))}
    </div>
  );
};