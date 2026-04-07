import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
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

describe('Accordion - Edge Cases and Error Handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset any DOM modifications between tests
    document.body.innerHTML = '';
  });

  afterEach(() => {
    // Clean up any remaining timers or event listeners
    jest.clearAllTimers();
  });

  describe('Malformed Data Handling', () => {
    it('handles null items array gracefully', () => {
      // @ts-expect-error - Testing runtime error handling
      render(<Accordion items={null} />);

      expect(screen.getByText('No accordion items to display')).toBeInTheDocument();
      const emptyDiv = document.querySelector('.accordion--empty');
      expect(emptyDiv).toBeInTheDocument();
      expect(emptyDiv).toHaveClass('accordion', 'accordion--empty');
    });

    it('handles undefined items array gracefully', () => {
      // @ts-expect-error - Testing runtime error handling
      render(<Accordion items={undefined} />);

      expect(screen.getByText('No accordion items to display')).toBeInTheDocument();
      const emptyDiv = document.querySelector('.accordion--empty');
      expect(emptyDiv).toBeInTheDocument();
      expect(emptyDiv).toHaveClass('accordion', 'accordion--empty');
    });

    it('handles items with missing id property', () => {
      const malformedItems = [
        {
          title: 'Panel without ID',
          content: <div>Content</div>,
        },
      ] as AccordionItem[];

      // Should not crash, but may have undefined behavior
      expect(() => {
        render(<Accordion items={malformedItems} />);
      }).not.toThrow();
    });

    it('handles items with null/undefined content', () => {
      const itemsWithNullContent: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Panel with null content',
          content: null,
        },
        {
          id: 'panel-2',
          title: 'Panel with undefined content',
          content: undefined,
        },
      ];

      render(<Accordion items={itemsWithNullContent} />);

      expect(screen.getByText('Panel with null content')).toBeInTheDocument();
      expect(screen.getByText('Panel with undefined content')).toBeInTheDocument();
    });

    it('handles items with empty string titles', () => {
      const itemsWithEmptyTitles: AccordionItem[] = [
        {
          id: 'panel-1',
          title: '',
          content: <div>Content for empty title</div>,
        },
        {
          id: 'panel-2',
          title: '   ', // Whitespace only
          content: <div>Content for whitespace title</div>,
        },
      ];

      render(<Accordion items={itemsWithEmptyTitles} />);

      // Should render buttons even with empty/whitespace titles
      const buttons = screen.getAllByRole('button');
      expect(buttons).toHaveLength(2);
    });

    it('handles extremely long content gracefully', () => {
      const longContent = 'x'.repeat(10000);
      const itemsWithLongContent: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Panel with very long content',
          content: <div>{longContent}</div>,
        },
      ];

      render(<Accordion items={itemsWithLongContent} />);

      const header = screen.getByRole('button', { name: /panel with very long content/i });
      expect(header).toBeInTheDocument();
    });
  });

  describe('Rapid User Interactions', () => {
    const mockItems: AccordionItem[] = [
      {
        id: 'panel-1',
        title: 'First Panel',
        content: <div>First content</div>,
      },
      {
        id: 'panel-2',
        title: 'Second Panel',
        content: <div>Second content</div>,
      },
      {
        id: 'panel-3',
        title: 'Third Panel',
        content: <div>Third content</div>,
      },
    ];

    it('handles rapid clicking on same panel', async () => {
      const onPanelChange = jest.fn();
      render(<Accordion items={mockItems} onPanelChange={onPanelChange} />);

      const firstHeader = screen.getByRole('button', { name: /first panel/i });

      // Initially collapsed
      expect(firstHeader).toHaveAttribute('aria-expanded', 'false');

      // Rapid clicks - use userEvent for more realistic interaction
      await userEvent.click(firstHeader); // 1st click - should expand
      await userEvent.click(firstHeader); // 2nd click - should collapse
      await userEvent.click(firstHeader); // 3rd click - should expand

      // Should be expanded after 3 clicks
      await waitFor(() => {
        expect(firstHeader).toHaveAttribute('aria-expanded', 'true');
      });

      // Verify onPanelChange was called correctly
      expect(onPanelChange).toHaveBeenCalledTimes(3);
    });

    it('handles rapid clicking across multiple panels', async () => {
      const onPanelChange = jest.fn();
      render(<Accordion items={mockItems} onPanelChange={onPanelChange} />);

      const firstHeader = screen.getByRole('button', { name: /first panel/i });
      const secondHeader = screen.getByRole('button', { name: /second panel/i });
      const thirdHeader = screen.getByRole('button', { name: /third panel/i });

      // Rapid clicks across panels
      await act(async () => {
        fireEvent.click(firstHeader);
        fireEvent.click(secondHeader);
        fireEvent.click(thirdHeader);
        fireEvent.click(firstHeader);
      });

      // Only the last clicked panel should be expanded
      await waitFor(() => {
        expect(firstHeader).toHaveAttribute('aria-expanded', 'true');
        expect(secondHeader).toHaveAttribute('aria-expanded', 'false');
        expect(thirdHeader).toHaveAttribute('aria-expanded', 'false');
      });
    });

    it('handles rapid keyboard navigation', async () => {
      render(<Accordion items={mockItems} />);

      const firstHeader = screen.getByRole('button', { name: /first panel/i });
      const secondHeader = screen.getByRole('button', { name: /second panel/i });
      const thirdHeader = screen.getByRole('button', { name: /third panel/i });

      firstHeader.focus();

      // Rapid keyboard navigation
      await act(async () => {
        fireEvent.keyDown(firstHeader, { key: 'ArrowDown' });
        fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
        fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
        fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
      });

      // Focus should be on third header after navigation
      await waitFor(() => {
        expect(thirdHeader).toHaveFocus();
      });
    });
  });

  describe('Dynamic Content Changes', () => {
    it('updates properly when items array changes', async () => {
      const initialItems: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Initial Panel',
          content: <div>Initial content</div>,
        },
      ];

      const { rerender } = render(<Accordion items={initialItems} />);

      expect(screen.getByText('Initial Panel')).toBeInTheDocument();

      const updatedItems: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Updated Panel',
          content: <div>Updated content</div>,
        },
        {
          id: 'panel-2',
          title: 'New Panel',
          content: <div>New content</div>,
        },
      ];

      rerender(<Accordion items={updatedItems} />);

      expect(screen.getByText('Updated Panel')).toBeInTheDocument();
      expect(screen.getByText('New Panel')).toBeInTheDocument();
      expect(screen.queryByText('Initial Panel')).not.toBeInTheDocument();
    });

    it('maintains expanded state when items change but expanded item remains', async () => {
      const initialItems: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Panel 1',
          content: <div>Content 1</div>,
        },
        {
          id: 'panel-2',
          title: 'Panel 2',
          content: <div>Content 2</div>,
        },
      ];

      const { rerender } = render(<Accordion items={initialItems} />);

      // Expand first panel
      const firstHeader = screen.getByRole('button', { name: /panel 1/i });
      await userEvent.click(firstHeader);
      expect(firstHeader).toHaveAttribute('aria-expanded', 'true');

      // Change items but keep the expanded one
      const updatedItems: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Panel 1 Updated',
          content: <div>Content 1 Updated</div>,
        },
        {
          id: 'panel-3',
          title: 'Panel 3',
          content: <div>Content 3</div>,
        },
      ];

      rerender(<Accordion items={updatedItems} />);

      const updatedFirstHeader = screen.getByRole('button', { name: /panel 1 updated/i });
      expect(updatedFirstHeader).toHaveAttribute('aria-expanded', 'true');
    });

    it('collapses when expanded item is removed from items array', async () => {
      const initialItems: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Panel 1',
          content: <div>Content 1</div>,
        },
        {
          id: 'panel-2',
          title: 'Panel 2',
          content: <div>Content 2</div>,
        },
      ];

      const { rerender } = render(<Accordion items={initialItems} />);

      // Expand first panel
      const firstHeader = screen.getByRole('button', { name: /panel 1/i });
      await userEvent.click(firstHeader);
      expect(firstHeader).toHaveAttribute('aria-expanded', 'true');

      // Remove the expanded panel from items
      const updatedItems: AccordionItem[] = [
        {
          id: 'panel-2',
          title: 'Panel 2',
          content: <div>Content 2</div>,
        },
      ];

      rerender(<Accordion items={updatedItems} />);

      // Should have no expanded panels
      const remainingHeader = screen.getByRole('button', { name: /panel 2/i });
      expect(remainingHeader).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('Touch and Mobile Interactions', () => {
    it('handles touch events on mobile', async () => {
      const mockItems: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Touch Panel',
          content: <div>Touch content</div>,
        },
      ];

      render(<Accordion items={mockItems} />);

      const header = screen.getByRole('button', { name: /touch panel/i });

      // Simulate touch events
      fireEvent.touchStart(header);
      fireEvent.touchEnd(header);
      fireEvent.click(header);

      await waitFor(() => {
        expect(header).toHaveAttribute('aria-expanded', 'true');
      });
    });

    it('handles prevented default on click events properly', async () => {
      const mockItems: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Panel',
          content: <div>Content</div>,
        },
      ];

      render(<Accordion items={mockItems} />);

      const header = screen.getByRole('button', { name: /panel/i });

      // Create a spy on preventDefault
      const preventDefaultSpy = jest.fn();
      const mockClickEvent = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
      });

      // Override preventDefault on the event
      Object.defineProperty(mockClickEvent, 'preventDefault', {
        value: preventDefaultSpy,
        writable: false,
      });

      // Dispatch the event
      header.dispatchEvent(mockClickEvent);

      await waitFor(() => {
        expect(header).toHaveAttribute('aria-expanded', 'true');
      });

      // The panel should expand regardless of preventDefault behavior
      expect(preventDefaultSpy).toHaveBeenCalled();
    });
  });

  describe('Error Boundary Scenarios', () => {
    it('handles content that throws during rendering', () => {
      const ThrowingComponent = () => {
        throw new Error('Test error');
      };

      const itemsWithErrorContent: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Normal Panel',
          content: <div>Normal content</div>,
        },
        {
          id: 'panel-2',
          title: 'Error Panel',
          content: <ThrowingComponent />,
        },
      ];

      // This would normally throw without proper error boundaries
      expect(() => {
        render(<Accordion items={itemsWithErrorContent} />);
      }).toThrow('Test error');
    });
  });

  describe('Performance Edge Cases', () => {
    it('handles large numbers of accordion items', () => {
      const manyItems: AccordionItem[] = Array.from({ length: 100 }, (_, i) => ({
        id: `panel-${i}`,
        title: `Panel ${i + 1}`,
        content: <div>Content for panel {i + 1}</div>,
      }));

      const startTime = performance.now();
      render(<Accordion items={manyItems} />);
      const endTime = performance.now();

      // Should render reasonably fast (under 500ms for 100 items - more lenient for CI)
      expect(endTime - startTime).toBeLessThan(500);

      // Check that all panels are rendered
      expect(screen.getAllByRole('button')).toHaveLength(100);
    });

    it('handles complex nested content without performance degradation', async () => {
      const complexContent = (
        <div>
          {Array.from({ length: 50 }, (_, i) => (
            <div key={i}>
              <p>Paragraph {i + 1}</p>
              <ul>
                {Array.from({ length: 10 }, (_, j) => (
                  <li key={j}>List item {j + 1} for paragraph {i + 1}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );

      const complexItems: AccordionItem[] = [
        {
          id: 'complex-panel',
          title: 'Complex Content Panel',
          content: complexContent,
        },
      ];

      render(<Accordion items={complexItems} />);

      const header = screen.getByRole('button', { name: /complex content panel/i });

      const startTime = performance.now();
      await userEvent.click(header);
      const endTime = performance.now();

      // Expansion should be reasonably fast even with complex content (more lenient for CI)
      expect(endTime - startTime).toBeLessThan(200);
      expect(header).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('Memory Management', () => {
    it('cleans up refs when component unmounts', () => {
      const mockItems: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Panel 1',
          content: <div>Content 1</div>,
        },
      ];

      const { unmount } = render(<Accordion items={mockItems} />);

      // Get a reference to ensure it exists
      const header = screen.getByRole('button', { name: /panel 1/i });
      expect(header).toBeInTheDocument();

      // Unmount should not cause memory leaks
      expect(() => {
        unmount();
      }).not.toThrow();
    });

    it('handles rapid mount/unmount cycles', () => {
      const mockItems: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Panel 1',
          content: <div>Content 1</div>,
        },
      ];

      // Simulate rapid mount/unmount
      for (let i = 0; i < 10; i++) {
        const { unmount } = render(<Accordion items={mockItems} />);
        unmount();
      }

      // Final render should work without issues
      render(<Accordion items={mockItems} />);
      expect(screen.getByRole('button', { name: /panel 1/i })).toBeInTheDocument();
    });
  });

  describe('Browser Compatibility Edge Cases', () => {
    it('handles missing matchMedia API gracefully', () => {
      const originalMatchMedia = window.matchMedia;

      // Remove matchMedia to simulate older browsers
      delete (window as any).matchMedia;

      const mockItems: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Panel 1',
          content: <div>Content 1</div>,
        },
      ];

      expect(() => {
        render(<Accordion items={mockItems} />);
      }).not.toThrow();

      // Restore matchMedia
      window.matchMedia = originalMatchMedia;
    });

    it('handles focus-visible when not supported', async () => {
      const mockItems: AccordionItem[] = [
        {
          id: 'panel-1',
          title: 'Panel 1',
          content: <div>Content 1</div>,
        },
      ];

      render(<Accordion items={mockItems} />);

      const header = screen.getByRole('button', { name: /panel 1/i });

      // Focus should still work even if :focus-visible is not supported
      header.focus();
      expect(header).toHaveFocus();
    });
  });
});