import '@testing-library/jest-dom';

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { HamburgerButton } from './HamburgerButton';

describe('HamburgerButton', () => {
  const mockOnClick = jest.fn();

  beforeEach(() => {
    mockOnClick.mockClear();
  });

  it('renders closed state correctly', () => {
    render(<HamburgerButton isOpen={false} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-label', 'Open navigation menu');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-controls', 'mobile-navigation');
  });

  it('renders open state correctly', () => {
    render(<HamburgerButton isOpen={true} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-label', 'Close navigation menu');
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  it('calls onClick when clicked', async () => {
    render(<HamburgerButton isOpen={false} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    await userEvent.click(button);

    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', async () => {
    render(<HamburgerButton isOpen={false} disabled={true} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    await userEvent.click(button);

    expect(mockOnClick).not.toHaveBeenCalled();
  });

  it('applies disabled styles when disabled', () => {
    render(<HamburgerButton isOpen={false} disabled={true} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('disabled:opacity-50', 'disabled:cursor-not-allowed');
    expect(button).toBeDisabled();
  });

  it('applies custom className', () => {
    const customClass = 'custom-hamburger-class';
    render(<HamburgerButton isOpen={false} className={customClass} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass(customClass);
  });

  it('has proper button type attribute', () => {
    render(<HamburgerButton isOpen={false} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('has proper focus and hover styles', () => {
    render(<HamburgerButton isOpen={false} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass(
      'hover:bg-gray-50',
      'focus:bg-gray-50',
      'focus:outline-none',
      'focus:ring-2',
      'focus:ring-blue-500',
      'focus:ring-offset-2',
    );
  });

  it('has proper transition animations', () => {
    render(<HamburgerButton isOpen={false} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('transition-all', 'duration-200', 'ease-in-out');
  });

  it('renders three hamburger lines', () => {
    render(<HamburgerButton isOpen={false} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    const lines = button.querySelectorAll('span');
    expect(lines).toHaveLength(3);
  });

  it('transforms lines correctly when open', () => {
    render(<HamburgerButton isOpen={true} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    const lines = button.querySelectorAll('span');

    // Top line should rotate
    expect(lines[0]).toHaveClass('rotate-45', 'translate-y-0');

    // Middle line should be hidden
    expect(lines[1]).toHaveClass('opacity-0');

    // Bottom line should rotate opposite direction
    expect(lines[2]).toHaveClass('-rotate-45', 'translate-y-0');
  });

  it('positions lines correctly when closed', () => {
    render(<HamburgerButton isOpen={false} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    const lines = button.querySelectorAll('span');

    // Top line should be positioned up
    expect(lines[0]).toHaveClass('-translate-y-1.5');

    // Middle line should be visible
    expect(lines[1]).toHaveClass('opacity-100');

    // Bottom line should be positioned down
    expect(lines[2]).toHaveClass('translate-y-1.5');
  });

  it('applies consistent line styling', () => {
    render(<HamburgerButton isOpen={false} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    const lines = button.querySelectorAll('span');

    lines.forEach(line => {
      expect(line).toHaveClass(
        'block',
        'absolute',
        'h-0.5',
        'w-5',
        'bg-gray-700',
        'transition-all',
        'duration-200',
        'ease-in-out',
      );
    });
  });

  it('handles keyboard interaction correctly', () => {
    render(<HamburgerButton isOpen={false} onClick={mockOnClick} />);

    const button = screen.getByRole('button');

    // Enter key
    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.keyUp(button, { key: 'Enter' });

    // Space key
    fireEvent.keyDown(button, { key: ' ' });
    fireEvent.keyUp(button, { key: ' ' });

    // Should be clickable via keyboard
    expect(button).not.toHaveAttribute('tabindex', '-1');
  });

  it('maintains aspect ratio and size', () => {
    render(<HamburgerButton isOpen={false} onClick={mockOnClick} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('w-10', 'h-10');
  });
});
