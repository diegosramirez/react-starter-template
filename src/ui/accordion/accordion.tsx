import { useCallback, useRef, useState } from 'react';

import styles from './accordion.module.css';
import { AccordionPanel } from './accordion-panel';
import { AccordionProps } from './types';
import { useKeyboardNavigation } from './use-keyboard-navigation';

export function Accordion({ items, defaultExpanded, className = '', ...props }: AccordionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(defaultExpanded || null);
  const accordionRef = useRef<HTMLDivElement>(null);

  const handleToggle = useCallback((id: string) => {
    setExpandedId(current => (current === id ? null : id));
  }, []);

  // Handle keyboard navigation
  const { setHeaderRef, handleKeyDown } = useKeyboardNavigation({
    itemCount: items.length,
    onToggle: handleToggle,
    items,
  });

  // Handle empty items gracefully
  if (!items || items.length === 0) {
    return (
      <div className={`${styles.accordion} ${className}`} role='region' aria-label='Empty accordion' {...props}>
        <div style={{ padding: '1rem', textAlign: 'center', color: '#718096' }}>No items to display</div>
      </div>
    );
  }

  return (
    <div
      ref={accordionRef}
      className={`${styles.accordion} ${className}`}
      role='region'
      aria-label='Accordion'
      {...props}
    >
      {items.map((item, index) => {
        // Validate item structure
        if (!item || typeof item.id !== 'string' || typeof item.title !== 'string') {
          console.warn(`Invalid accordion item at index ${index}:`, item);
          return null;
        }

        return (
          <AccordionPanel
            key={item.id}
            ref={setHeaderRef(index)}
            item={item}
            isExpanded={expandedId === item.id}
            index={index}
            onToggle={handleToggle}
            onKeyDown={handleKeyDown}
          />
        );
      })}
    </div>
  );
}
