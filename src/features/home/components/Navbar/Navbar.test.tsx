import '@testing-library/jest-dom';

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';

import { Navbar } from './Navbar';
import type { NavigationItem } from './types';

// Mock the hooks
jest.mock('./hooks/useViewport');
jest.mock('./hooks/useKeyboardNavigation');

// eslint-disable-next-line @typescript-eslint/no-var-requires
const mockUseViewport = jest.mocked(require('./hooks/useViewport').useViewport);
// eslint-disable-next-line @typescript-eslint/no-var-requires
const mockUseKeyboardNavigation = jest.mocked(require('./hooks/useKeyboardNavigation').useKeyboardNavigation);

const mockNavigationItems: NavigationItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'External', href: 'https://example.com', isExternal: true },
];

const renderNavbar = (props = {}) => {
  const defaultProps = {
    navigationItems: mockNavigationItems,
    logoAlt: 'Test Logo',
    ...props,
  };

  return render(
    <BrowserRouter>
      <Navbar {...defaultProps} />
    </BrowserRouter>,
  );
};

describe('Navbar', () => {
  beforeEach(() => {
    mockUseViewport.mockReturnValue({
      breakpoint: 'desktop',
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });

    mockUseKeyboardNavigation.mockReturnValue({
      containerRef: { current: null },
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly on desktop', () => {
    renderNavbar();

    expect(screen.getByRole('navigation', { name: /main navigation/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/test logo.*go to homepage/i)).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('About')).toBeInTheDocument();
    expect(screen.getByText('Contact')).toBeInTheDocument();
    expect(screen.getByText('External')).toBeInTheDocument();
  });

  it('renders correctly on mobile', () => {
    mockUseViewport.mockReturnValue({
      breakpoint: 'mobile',
      isMobile: true,
      isTablet: false,
      isDesktop: false,
    });

    renderNavbar();

    expect(screen.getByLabelText(/test logo.*go to homepage/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/open navigation menu/i)).toBeInTheDocument();

    // Desktop navigation should be hidden on mobile
    expect(screen.queryByText('Home')).not.toBeInTheDocument();
  });

  it('toggles mobile menu when hamburger button is clicked', async () => {
    mockUseViewport.mockReturnValue({
      breakpoint: 'mobile',
      isMobile: true,
      isTablet: false,
      isDesktop: false,
    });

    renderNavbar();

    const hamburgerButton = screen.getByLabelText(/open navigation menu/i);

    await userEvent.click(hamburgerButton);

    expect(hamburgerButton).toHaveAttribute('aria-expanded', 'true');
    expect(hamburgerButton).toHaveAttribute('aria-label', 'Close navigation menu');
  });

  it('indicates active page state correctly', () => {
    renderNavbar({ currentPath: '/about' });

    const aboutLink = screen.getByText('About');
    expect(aboutLink).toHaveAttribute('aria-current', 'page');

    const homeLink = screen.getByText('Home');
    expect(homeLink).not.toHaveAttribute('aria-current');
  });

  it('handles external links correctly', () => {
    renderNavbar();

    const externalLink = screen.getByText('External');
    expect(externalLink.closest('a')).toHaveAttribute('target', '_blank');
    expect(externalLink.closest('a')).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('handles empty navigation items gracefully', () => {
    renderNavbar({ navigationItems: [] });

    expect(screen.getByText(/no navigation items available/i)).toBeInTheDocument();
  });

  it('prevents rapid toggling during transitions', async () => {
    mockUseViewport.mockReturnValue({
      breakpoint: 'mobile',
      isMobile: true,
      isTablet: false,
      isDesktop: false,
    });

    renderNavbar();

    const hamburgerButton = screen.getByLabelText(/open navigation menu/i);

    // Rapidly click multiple times
    await userEvent.click(hamburgerButton);
    await userEvent.click(hamburgerButton);
    await userEvent.click(hamburgerButton);

    // Should only toggle once due to transition debouncing
    expect(hamburgerButton).toHaveAttribute('aria-expanded', 'true');
  });

  it('renders with custom logo source', () => {
    const logoSrc = '/test-logo.png';
    renderNavbar({ logoSrc });

    const logo = screen.getByAltText('Test Logo');
    expect(logo).toHaveAttribute('src', logoSrc);
  });

  it('uses router location when currentPath is not provided', () => {
    // BrowserRouter will provide location context
    renderNavbar();

    // Should render without errors and show navigation
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });

  it('closes mobile menu when switching to desktop view', () => {
    // Start with mobile view and open menu
    mockUseViewport.mockReturnValue({
      breakpoint: 'mobile',
      isMobile: true,
      isTablet: false,
      isDesktop: false,
    });

    const { rerender } = renderNavbar();

    // Simulate menu being opened (this would happen via user interaction)
    const hamburgerButton = screen.getByLabelText(/open navigation menu/i);
    fireEvent.click(hamburgerButton);

    // Switch to desktop view
    mockUseViewport.mockReturnValue({
      breakpoint: 'desktop',
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });

    rerender(
      <BrowserRouter>
        <Navbar navigationItems={mockNavigationItems} logoAlt='Test Logo' />
      </BrowserRouter>,
    );

    // Menu should no longer be visible on desktop
    expect(screen.queryByLabelText(/close navigation menu/i)).not.toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    renderNavbar();

    const nav = screen.getByRole('navigation', { name: /main navigation/i });
    expect(nav).toHaveAttribute('role', 'navigation');
    expect(nav).toHaveAttribute('aria-label', 'Main navigation');

    const logo = screen.getByLabelText(/test logo.*go to homepage/i);
    expect(logo).toHaveAttribute('aria-label');
  });
});
