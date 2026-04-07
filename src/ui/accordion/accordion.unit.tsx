import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Accordion, AccordionItem } from './accordion';

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

const mockItems: AccordionItem[] = [
  {
    id: 'panel-1',
    title: 'First Panel',
    content: <div>First panel content</div>,
  },
  {
    id: 'panel-2',
    title: 'Second Panel',
    content: <div>Second panel content</div>,
  },
  {
    id: 'panel-3',
    title: 'Third Panel',
    content: <div>Third panel content</div>,
  },
];

describe('Accordion', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('renders accordion with all panel titles when collapsed', () => {
      render(<Accordion items={mockItems} />);

      expect(screen.getByText('First Panel')).toBeInTheDocument();
      expect(screen.getByText('Second Panel')).toBeInTheDocument();
      expect(screen.getByText('Third Panel')).toBeInTheDocument();

      // Content should not be in document initially
      expect(screen.queryByText('First panel content')).not.toBeInTheDocument();
      expect(screen.queryByText('Second panel content')).not.toBeInTheDocument();
      expect(screen.queryByText('Third panel content')).not.toBeInTheDocument();
    });

    it('handles empty data array gracefully', () => {
      render(<Accordion items={[]} />);

      expect(screen.getByText('No accordion items to display')).toBeInTheDocument();
      expect(screen.getByRole('region', { name: 'Accordion' })).toHaveClass('accordion--empty');
    });

    it('applies custom className', () => {
      render(<Accordion items={mockItems} className="custom-class" />);

      expect(screen.getByRole('region', { name: 'Accordion' })).toHaveClass('accordion', 'custom-class');
    });
  });

  describe('Panel Expansion', () => {
    it('expands panel when header is clicked', async () => {
      render(<Accordion items={mockItems} />);

      const firstPanelHeader = screen.getByRole('button', { name: /first panel/i });
      await userEvent.click(firstPanelHeader);

      expect(screen.getByText('First panel content')).toBeInTheDocument();
      expect(firstPanelHeader).toHaveAttribute('aria-expanded', 'true');
    });

    it('collapses expanded panel when clicked again', async () => {
      render(<Accordion items={mockItems} />);

      const firstPanelHeader = screen.getByRole('button', { name: /first panel/i });

      // Expand
      await userEvent.click(firstPanelHeader);
      expect(firstPanelHeader).toHaveAttribute('aria-expanded', 'true');

      // Collapse
      await userEvent.click(firstPanelHeader);
      expect(firstPanelHeader).toHaveAttribute('aria-expanded', 'false');
    });

    it('automatically collapses previous panel when expanding new one', async () => {
      render(<Accordion items={mockItems} />);

      const firstPanelHeader = screen.getByRole('button', { name: /first panel/i });
      const secondPanelHeader = screen.getByRole('button', { name: /second panel/i });

      // Expand first panel
      await userEvent.click(firstPanelHeader);
      expect(firstPanelHeader).toHaveAttribute('aria-expanded', 'true');

      // Expand second panel - first should collapse
      await userEvent.click(secondPanelHeader);
      expect(firstPanelHeader).toHaveAttribute('aria-expanded', 'false');
      expect(secondPanelHeader).toHaveAttribute('aria-expanded', 'true');
    });

    it('calls onPanelChange when panel state changes', async () => {
      const onPanelChange = jest.fn();
      render(<Accordion items={mockItems} onPanelChange={onPanelChange} />);

      const firstPanelHeader = screen.getByRole('button', { name: /first panel/i });

      await userEvent.click(firstPanelHeader);
      expect(onPanelChange).toHaveBeenCalledWith('panel-1');

      await userEvent.click(firstPanelHeader);
      expect(onPanelChange).toHaveBeenCalledWith(null);
    });
  });

  describe('Default Expanded Panel', () => {
    it('expands specified panel by default', () => {
      render(<Accordion items={mockItems} defaultExpanded="panel-2" />);

      const secondPanelHeader = screen.getByRole('button', { name: /second panel/i });
      expect(secondPanelHeader).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByText('Second panel content')).toBeInTheDocument();
    });

    it('warns about invalid defaultExpanded panel ID', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      render(<Accordion items={mockItems} defaultExpanded="invalid-id" />);

      expect(consoleSpy).toHaveBeenCalledWith(
        'Accordion: defaultExpanded panel ID "invalid-id" not found in items array'
      );

      consoleSpy.mockRestore();
    });
  });

  describe('Keyboard Navigation', () => {
    it('supports Tab navigation between panel headers', async () => {
      render(<Accordion items={mockItems} />);

      const firstHeader = screen.getByRole('button', { name: /first panel/i });
      const secondHeader = screen.getByRole('button', { name: /second panel/i });

      firstHeader.focus();
      await userEvent.tab();
      expect(secondHeader).toHaveFocus();
    });

    it('expands panel with Enter key', async () => {
      render(<Accordion items={mockItems} />);

      const firstHeader = screen.getByRole('button', { name: /first panel/i });
      firstHeader.focus();

      await userEvent.keyboard('{Enter}');
      expect(firstHeader).toHaveAttribute('aria-expanded', 'true');
    });

    it('expands panel with Space key', async () => {
      render(<Accordion items={mockItems} />);

      const firstHeader = screen.getByRole('button', { name: /first panel/i });
      firstHeader.focus();

      await userEvent.keyboard(' ');
      expect(firstHeader).toHaveAttribute('aria-expanded', 'true');
    });

    it('navigates between headers with Arrow keys', async () => {
      render(<Accordion items={mockItems} />);

      const firstHeader = screen.getByRole('button', { name: /first panel/i });
      const secondHeader = screen.getByRole('button', { name: /second panel/i });
      const thirdHeader = screen.getByRole('button', { name: /third panel/i });

      firstHeader.focus();

      // Arrow down to second header
      fireEvent.keyDown(firstHeader, { key: 'ArrowDown' });
      await waitFor(() => expect(secondHeader).toHaveFocus());

      // Arrow down to third header
      fireEvent.keyDown(secondHeader, { key: 'ArrowDown' });
      await waitFor(() => expect(thirdHeader).toHaveFocus());

      // Arrow down wraps to first header
      fireEvent.keyDown(thirdHeader, { key: 'ArrowDown' });
      await waitFor(() => expect(firstHeader).toHaveFocus());
    });

    it('navigates backwards with Arrow Up key', async () => {
      render(<Accordion items={mockItems} />);

      const firstHeader = screen.getByRole('button', { name: /first panel/i });
      const thirdHeader = screen.getByRole('button', { name: /third panel/i });

      firstHeader.focus();

      // Arrow up wraps to last header
      fireEvent.keyDown(firstHeader, { key: 'ArrowUp' });
      await waitFor(() => expect(thirdHeader).toHaveFocus());
    });

    it('navigates to first panel with Home key', async () => {
      render(<Accordion items={mockItems} />);

      const secondHeader = screen.getByRole('button', { name: /second panel/i });
      const firstHeader = screen.getByRole('button', { name: /first panel/i });

      secondHeader.focus();

      fireEvent.keyDown(secondHeader, { key: 'Home' });
      await waitFor(() => expect(firstHeader).toHaveFocus());
    });

    it('navigates to last panel with End key', async () => {
      render(<Accordion items={mockItems} />);

      const firstHeader = screen.getByRole('button', { name: /first panel/i });
      const thirdHeader = screen.getByRole('button', { name: /third panel/i });

      firstHeader.focus();

      fireEvent.keyDown(firstHeader, { key: 'End' });
      await waitFor(() => expect(thirdHeader).toHaveFocus());
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes for accordion region', () => {
      render(<Accordion items={mockItems} />);

      const accordionRegion = screen.getByRole('region', { name: 'Accordion' });
      expect(accordionRegion).toBeInTheDocument();
    });

    it('has proper ARIA attributes for panel headers', () => {
      render(<Accordion items={mockItems} />);

      const firstHeader = screen.getByRole('button', { name: /first panel/i });

      expect(firstHeader).toHaveAttribute('aria-expanded', 'false');
      expect(firstHeader).toHaveAttribute('aria-controls', 'accordion-content-panel-1');
      expect(firstHeader).toHaveAttribute('id', 'accordion-header-panel-1');
    });

    it('has proper ARIA attributes for panel content', () => {
      render(<Accordion items={mockItems} />);

      const contentElement = document.getElementById('accordion-content-panel-1');

      expect(contentElement).toHaveAttribute('aria-labelledby', 'accordion-header-panel-1');
      expect(contentElement).toHaveAttribute('aria-hidden', 'true');
    });

    it('updates aria-hidden when panel expands', async () => {
      render(<Accordion items={mockItems} />);

      const firstHeader = screen.getByRole('button', { name: /first panel/i });
      const contentElement = document.getElementById('accordion-content-panel-1');

      await userEvent.click(firstHeader);

      expect(contentElement).toHaveAttribute('aria-hidden', 'false');
    });

    it('has chevron icons with aria-hidden', () => {
      render(<Accordion items={mockItems} />);

      const chevrons = document.querySelectorAll('.accordion-panel__chevron');
      chevrons.forEach(chevron => {
        expect(chevron).toHaveAttribute('aria-hidden', 'true');
      });
    });
  });

  describe('Animation and Reduced Motion', () => {
    it('applies animation styles to panel content', async () => {
      render(<Accordion items={mockItems} />);

      const contentElement = document.getElementById('accordion-content-panel-1');

      expect(contentElement).toHaveStyle('max-height: 0px');
      expect(contentElement).toHaveStyle('transition: max-height 300ms cubic-bezier(0.4, 0, 0.2, 1)');
    });

    it('respects prefers-reduced-motion setting', () => {
      // Mock reduced motion preference
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: jest.fn().mockImplementation(query => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
        })),
      });

      render(<Accordion items={mockItems} />);

      const contentElement = document.getElementById('accordion-content-panel-1');
      expect(contentElement).toHaveStyle('transition: none');
    });
  });
});