import '@testing-library/jest-dom';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';

import type { NavigationItem } from '../types';
import { MobileDrawer } from './MobileDrawer';

// Mock the useKeyboardNavigation hook
jest.mock('../hooks/useKeyboardNavigation');

// eslint-disable-next-line @typescript-eslint/no-var-requires
const mockUseKeyboardNavigation = jest.mocked(require('../hooks/useKeyboardNavigation').useKeyboardNavigation);

const mockNavigationItems: NavigationItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

const renderMobileDrawer = (props = {}) => {
  const defaultProps = {
    isOpen: false,
    onClose: jest.fn(),
    navigationItems: mockNavigationItems,
    ...props,
  };

  return render(
    <BrowserRouter>
      <MobileDrawer {...defaultProps} />
    </BrowserRouter>,
  );
};

describe('MobileDrawer', () => {
  beforeEach(() => {
    mockUseKeyboardNavigation.mockReturnValue({
      containerRef: { current: null },
    });

    // Mock body style
    Object.defineProperty(document, 'body', {
      value: { style: {} },
      writable: true,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders closed state correctly', () => {
    renderMobileDrawer({ isOpen: false });

    const drawer = screen.getByRole('navigation', { name: /mobile navigation/i });
    expect(drawer).toHaveClass('-translate-x-full');
  });

  it('renders open state correctly', () => {
    renderMobileDrawer({ isOpen: true });

    const drawer = screen.getByRole('navigation', { name: /mobile navigation/i });
    expect(drawer).toHaveClass('translate-x-0');

    // Should show navigation items
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('About')).toBeInTheDocument();
    expect(screen.getByText('Contact')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    const onClose = jest.fn();

    renderMobileDrawer({ isOpen: true, onClose });

    const closeButton = screen.getByLabelText(/close navigation menu/i);
    await userEvent.click(closeButton);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when backdrop is clicked', async () => {
    const onClose = jest.fn();

    renderMobileDrawer({ isOpen: true, onClose });

    const backdrop = screen.getByLabelText(/close navigation menu/i).closest('.fixed');
    if (backdrop?.firstElementChild) {
      await userEvent.click(backdrop.firstElementChild as Element);
      expect(onClose).toHaveBeenCalledTimes(1);
    }
  });

  it('does not call onClose when clicking inside drawer', async () => {
    const onClose = jest.fn();

    renderMobileDrawer({ isOpen: true, onClose });

    const drawer = screen.getByRole('navigation', { name: /mobile navigation/i });
    await userEvent.click(drawer);

    expect(onClose).not.toHaveBeenCalled();
  });

  it('renders logo when provided', () => {
    const logoSrc = '/test-logo.png';
    const logoAlt = 'Test Logo';

    renderMobileDrawer({
      isOpen: true,
      logoSrc,
      logoAlt,
    });

    expect(screen.getByAltText(logoAlt)).toBeInTheDocument();
  });

  it('calls onClose when navigation link is clicked', async () => {
    const onClose = jest.fn();

    renderMobileDrawer({ isOpen: true, onClose });

    const homeLink = screen.getByText('Home');
    await userEvent.click(homeLink);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows active page state correctly', () => {
    renderMobileDrawer({
      isOpen: true,
      currentPath: '/about',
    });

    const aboutLink = screen.getByText('About');
    expect(aboutLink).toHaveAttribute('aria-current', 'page');
  });

  it('prevents body scroll when open', () => {
    renderMobileDrawer({ isOpen: true });

    expect(document.body.style.overflow).toBe('hidden');
  });

  it('restores body scroll when closed', () => {
    const { rerender } = renderMobileDrawer({ isOpen: true });

    // Initially should prevent scroll
    expect(document.body.style.overflow).toBe('hidden');

    // Should restore scroll when closed
    rerender(
      <BrowserRouter>
        <MobileDrawer isOpen={false} navigationItems={mockNavigationItems} onClose={jest.fn()} />
      </BrowserRouter>,
    );

    expect(document.body.style.overflow).toBe('');
  });

  it('has proper accessibility attributes', () => {
    renderMobileDrawer({ isOpen: true });

    const drawer = screen.getByRole('navigation', { name: /mobile navigation/i });
    expect(drawer).toHaveAttribute('id', 'mobile-navigation');
    expect(drawer).toHaveAttribute('role', 'navigation');
    expect(drawer).toHaveAttribute('aria-label', 'Mobile navigation');
  });

  it('has proper backdrop opacity transitions', () => {
    const { rerender } = renderMobileDrawer({ isOpen: false });

    const backdrop = document.querySelector('.fixed');
    expect(backdrop).toHaveClass('opacity-0', 'pointer-events-none');

    rerender(
      <BrowserRouter>
        <MobileDrawer isOpen={true} navigationItems={mockNavigationItems} onClose={jest.fn()} />
      </BrowserRouter>,
    );

    expect(backdrop).toHaveClass('opacity-100', 'pointer-events-auto');
  });

  it('handles empty navigation items', () => {
    renderMobileDrawer({
      isOpen: true,
      navigationItems: [],
    });

    expect(screen.getByText(/no navigation items available/i)).toBeInTheDocument();
  });

  it('shows ESC key instruction in footer', () => {
    renderMobileDrawer({ isOpen: true });

    expect(screen.getByText(/use esc key or tap outside to close/i)).toBeInTheDocument();
  });

  it('applies correct transition classes', () => {
    renderMobileDrawer({ isOpen: true });

    const backdrop = document.querySelector('.fixed');
    expect(backdrop).toHaveClass('transition-opacity', 'duration-300', 'ease-in-out');

    const drawer = screen.getByRole('navigation', { name: /mobile navigation/i });
    expect(drawer).toHaveClass('transition-transform', 'duration-300', 'ease-in-out');
  });

  it('has proper drawer positioning and size', () => {
    renderMobileDrawer({ isOpen: true });

    const drawer = screen.getByRole('navigation', { name: /mobile navigation/i });
    expect(drawer).toHaveClass('fixed', 'left-0', 'top-0', 'h-full', 'w-80', 'max-w-sm');
  });

  it('calls useKeyboardNavigation with correct props', () => {
    const onClose = jest.fn();

    renderMobileDrawer({
      isOpen: true,
      onClose,
    });

    expect(mockUseKeyboardNavigation).toHaveBeenCalledWith({
      isOpen: true,
      onClose,
      trapFocus: true,
    });
  });

  it('cleans up body overflow on unmount', () => {
    const { unmount } = renderMobileDrawer({ isOpen: true });

    expect(document.body.style.overflow).toBe('hidden');

    unmount();

    expect(document.body.style.overflow).toBe('');
  });
});
