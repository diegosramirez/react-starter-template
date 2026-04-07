import { HTMLAttributes, ReactNode } from 'react';

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  items: AccordionItem[];
  defaultExpanded?: string;
  className?: string;
}

export interface AccordionPanelProps {
  item: AccordionItem;
  isExpanded: boolean;
  onToggle: (id: string) => void;
  index: number;
  onKeyDown: (event: React.KeyboardEvent, index: number) => void;
}
