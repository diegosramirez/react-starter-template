import { forwardRef, useEffect, useRef, useState } from 'react';

import styles from './accordion.module.css';
import { AccordionPanelProps } from './types';

export const AccordionPanel = forwardRef<HTMLButtonElement, AccordionPanelProps>(function AccordionPanel(
  { item, isExpanded, onToggle, index, onKeyDown },
  ref,
) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState<number>(0);

  // Calculate content height for smooth animations
  useEffect(() => {
    if (contentRef.current) {
      const height = contentRef.current.scrollHeight;
      setContentHeight(height);
    }
  }, [item.content, isExpanded]);

  const handleClick = () => {
    onToggle(item.id);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    onKeyDown(event, index);
  };

  // Generate IDs for accessibility
  const headerId = `accordion-header-${item.id}`;
  const panelId = `accordion-panel-${item.id}`;

  // SVG chevron icon
  const ChevronIcon = () => (
    <svg
      className={`${styles.icon} ${isExpanded ? styles.iconExpanded : ''}`}
      fill='none'
      viewBox='0 0 24 24'
      stroke='currentColor'
      aria-hidden='true'
    >
      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
    </svg>
  );

  return (
    <div className={styles.panel}>
      <button
        ref={ref}
        id={headerId}
        className={styles.header}
        type='button'
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        <h3 className={styles.title}>{item.title}</h3>
        <ChevronIcon />
      </button>

      <div
        id={panelId}
        className={styles.content}
        role='region'
        aria-labelledby={headerId}
        style={{
          height: isExpanded ? `${contentHeight}px` : '0px',
        }}
      >
        <div ref={contentRef} className={styles.contentInner}>
          {item.content}
        </div>
      </div>
    </div>
  );
});
