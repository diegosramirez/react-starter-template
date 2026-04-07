import React, { useRef, useEffect } from 'react';
import { AccordionItem } from './accordion';

export interface AccordionPanelProps {
  item: AccordionItem;
  isExpanded: boolean;
  onToggle: () => void;
  setPanelRef: (panelId: string, element: HTMLButtonElement | null) => void;
  index: number;
}

export const AccordionPanel: React.FC<AccordionPanelProps> = ({
  item,
  isExpanded,
  onToggle,
  setPanelRef,
  index,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLButtonElement>(null);
  const contentId = `accordion-content-${item.id}`;
  const headerId = `accordion-header-${item.id}`;

  // Set up panel ref for keyboard navigation
  useEffect(() => {
    setPanelRef(item.id, headerRef.current);
    return () => setPanelRef(item.id, null);
  }, [item.id, setPanelRef]);

  // Handle reduced motion preference
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleClick = (event: React.MouseEvent) => {
    event.preventDefault();
    onToggle();
  };

  return (
    <div className={`accordion-panel ${isExpanded ? 'accordion-panel--expanded' : ''}`}>
      <button
        ref={headerRef}
        id={headerId}
        className="accordion-panel__header"
        onClick={handleClick}
        aria-expanded={isExpanded}
        aria-controls={contentId}
        type="button"
        data-accordion-header="true"
      >
        <span className="accordion-panel__title">{item.title}</span>
        <span
          className={`accordion-panel__chevron ${isExpanded ? 'accordion-panel__chevron--expanded' : ''}`}
          aria-hidden="true"
        >
          ▼
        </span>
      </button>

      <div
        ref={contentRef}
        id={contentId}
        className={`accordion-panel__content ${isExpanded ? 'accordion-panel__content--expanded' : ''}`}
        aria-labelledby={headerId}
        aria-hidden={!isExpanded}
        style={{
          maxHeight: isExpanded ? '1000px' : '0px',
          ...(isExpanded ? {} : { height: '0px' }),
          overflow: 'hidden',
          transition: prefersReducedMotion ? 'none' : 'max-height 300ms cubic-bezier(0.4, 0, 0.2, 1)',
          willChange: isExpanded ? 'max-height' : 'unset',
        }}
      >
        <div className="accordion-panel__content-inner">
          {isExpanded && item.content}
        </div>
      </div>
    </div>
  );
};