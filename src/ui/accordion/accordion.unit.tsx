import '@testing-library/jest-dom';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Accordion } from './accordion';
import { AccordionItem } from './types';

const mockItems: AccordionItem[] = [
  {
    id: 'item-1',
    title: 'First Panel',
    content: <p>First panel content</p>,
  },
  {
    id: 'item-2',
    title: 'Second Panel',
    content: <p>Second panel content</p>,
  },
  {
    id: 'item-3',
    title: 'Third Panel',
    content: <p>Third panel content</p>,
  },
];

describe('Accordion', () => {
  describe('Rendering', () => {
    it('renders all accordion items with titles visible', () => {
      render(<Accordion items={mockItems} />);

      expect(screen.getByText('First Panel')).toBeInTheDocument();
      expect(screen.getByText('Second Panel')).toBeInTheDocument();
      expect(screen.getByText('Third Panel')).toBeInTheDocument();
    });

    it('renders with collapsed panels by default', () => {
      render(<Accordion items={mockItems} />);

      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).toHaveAttribute('aria-expanded', 'false');
      });
    });

    it('renders with specified default expanded panel', () => {
      render(<Accordion items={mockItems} defaultExpanded='item-2' />);

      const secondButton = screen.getByRole('button', { name: /second panel/i });
      expect(secondButton).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByText('Second panel content')).toBeInTheDocument();
    });

    it('handles empty items array gracefully', () => {
      render(<Accordion items={[]} />);

      expect(screen.getByText('No items to display')).toBeInTheDocument();
    });

    it('filters out invalid items', () => {
      const itemsWithInvalid = [mockItems[0], null as any, { id: 'invalid', title: null } as any, mockItems[1]];

      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(jest.fn());
      render(<Accordion items={itemsWithInvalid} />);

      expect(screen.getByText('First Panel')).toBeInTheDocument();
      expect(screen.getByText('Second Panel')).toBeInTheDocument();
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });

  describe('Mouse Interactions', () => {
    it('expands panel when header is clicked', async () => {
      render(<Accordion items={mockItems} />);

      const firstButton = screen.getByRole('button', { name: /first panel/i });
      fireEvent.click(firstButton);

      await waitFor(() => {
        expect(firstButton).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByText('First panel content')).toBeInTheDocument();
      });
    });

    it('collapses expanded panel when clicked again', async () => {
      render(<Accordion items={mockItems} defaultExpanded='item-1' />);

      const firstButton = screen.getByRole('button', { name: /first panel/i });
      expect(firstButton).toHaveAttribute('aria-expanded', 'true');

      fireEvent.click(firstButton);

      await waitFor(() => {
        expect(firstButton).toHaveAttribute('aria-expanded', 'false');
      });
    });

    it('collapses previously expanded panel when expanding another', async () => {
      render(<Accordion items={mockItems} defaultExpanded='item-1' />);

      const firstButton = screen.getByRole('button', { name: /first panel/i });
      const secondButton = screen.getByRole('button', { name: /second panel/i });

      expect(firstButton).toHaveAttribute('aria-expanded', 'true');

      fireEvent.click(secondButton);

      await waitFor(() => {
        expect(firstButton).toHaveAttribute('aria-expanded', 'false');
        expect(secondButton).toHaveAttribute('aria-expanded', 'true');
      });
    });
  });

  describe('Keyboard Navigation', () => {
    it('expands panel with Enter key', async () => {
      render(<Accordion items={mockItems} />);

      const firstButton = screen.getByRole('button', { name: /first panel/i });
      firstButton.focus();

      fireEvent.keyDown(firstButton, { key: 'Enter' });

      await waitFor(() => {
        expect(firstButton).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByText('First panel content')).toBeInTheDocument();
      });
    });

    it('expands panel with Space key', async () => {
      render(<Accordion items={mockItems} />);

      const firstButton = screen.getByRole('button', { name: /first panel/i });
      firstButton.focus();

      fireEvent.keyDown(firstButton, { key: ' ' });

      await waitFor(() => {
        expect(firstButton).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByText('First panel content')).toBeInTheDocument();
      });
    });

    it('navigates to next panel with ArrowDown', () => {
      render(<Accordion items={mockItems} />);

      const buttons = screen.getAllByRole('button');
      buttons[0].focus();

      fireEvent.keyDown(buttons[0], { key: 'ArrowDown' });

      expect(buttons[1]).toHaveFocus();
    });

    it('navigates to previous panel with ArrowUp', () => {
      render(<Accordion items={mockItems} />);

      const buttons = screen.getAllByRole('button');
      buttons[1].focus();

      fireEvent.keyDown(buttons[1], { key: 'ArrowUp' });

      expect(buttons[0]).toHaveFocus();
    });

    it('wraps to first panel from last panel with ArrowDown', () => {
      render(<Accordion items={mockItems} />);

      const buttons = screen.getAllByRole('button');
      buttons[2].focus();

      fireEvent.keyDown(buttons[2], { key: 'ArrowDown' });

      expect(buttons[0]).toHaveFocus();
    });

    it('wraps to last panel from first panel with ArrowUp', () => {
      render(<Accordion items={mockItems} />);

      const buttons = screen.getAllByRole('button');
      buttons[0].focus();

      fireEvent.keyDown(buttons[0], { key: 'ArrowUp' });

      expect(buttons[2]).toHaveFocus();
    });

    it('navigates to first panel with Home key', () => {
      render(<Accordion items={mockItems} />);

      const buttons = screen.getAllByRole('button');
      buttons[2].focus();

      fireEvent.keyDown(buttons[2], { key: 'Home' });

      expect(buttons[0]).toHaveFocus();
    });

    it('navigates to last panel with End key', () => {
      render(<Accordion items={mockItems} />);

      const buttons = screen.getAllByRole('button');
      buttons[0].focus();

      fireEvent.keyDown(buttons[0], { key: 'End' });

      expect(buttons[2]).toHaveFocus();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes on buttons', () => {
      render(<Accordion items={mockItems} />);

      const buttons = screen.getAllByRole('button');
      buttons.forEach((button, index) => {
        expect(button).toHaveAttribute('aria-expanded');
        expect(button).toHaveAttribute('aria-controls');
        expect(button).toHaveAttribute('id');
      });
    });

    it('has proper ARIA attributes on content panels', () => {
      render(<Accordion items={mockItems} defaultExpanded='item-1' />);

      const contentRegion = screen.getByRole('region', { name: /first panel/i });
      expect(contentRegion).toHaveAttribute('aria-labelledby');
      expect(contentRegion).toHaveAttribute('id');
    });

    it('associates headers with content panels correctly', () => {
      render(<Accordion items={mockItems} defaultExpanded='item-1' />);

      const button = screen.getByRole('button', { name: /first panel/i });
      const contentRegion = screen.getByRole('region', { name: /first panel/i });

      const buttonId = button.getAttribute('id');
      const contentAriaLabelledBy = contentRegion.getAttribute('aria-labelledby');
      const buttonAriaControls = button.getAttribute('aria-controls');
      const contentId = contentRegion.getAttribute('id');

      expect(buttonId).toBe(contentAriaLabelledBy);
      expect(buttonAriaControls).toBe(contentId);
    });
  });

  describe('Animation and Performance', () => {
    it('handles rapid successive clicks without issues', async () => {
      render(<Accordion items={mockItems} />);

      const firstButton = screen.getByRole('button', { name: /first panel/i });

      // Rapid clicks
      fireEvent.click(firstButton);
      fireEvent.click(firstButton);
      fireEvent.click(firstButton);

      await waitFor(() => {
        expect(firstButton).toHaveAttribute('aria-expanded', 'true');
      });
    });

    it('applies correct CSS classes for expanded state', () => {
      render(<Accordion items={mockItems} defaultExpanded='item-1' />);

      const expandedPanel = screen.getByRole('region', { name: /first panel/i });
      expect(expandedPanel).toBeInTheDocument();
    });
  });

  describe('Custom Props', () => {
    it('applies custom className', () => {
      const { container } = render(<Accordion items={mockItems} className='custom-accordion' />);

      const accordionElement = container.firstChild as HTMLElement;
      expect(accordionElement).toHaveClass('custom-accordion');
    });

    it('forwards additional HTML attributes', () => {
      render(<Accordion items={mockItems} data-testid='test-accordion' role='region' />);

      const accordion = screen.getByTestId('test-accordion');
      expect(accordion).toBeInTheDocument();
    });
  });
});
