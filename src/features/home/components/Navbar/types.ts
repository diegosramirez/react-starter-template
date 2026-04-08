export interface NavigationItem {
  label: string;
  href: string;
  isExternal?: boolean;
  icon?: string;
}

export interface NavbarProps {
  navigationItems: NavigationItem[];
  logoSrc?: string;
  logoAlt?: string;
  currentPath?: string;
}

export type Breakpoint = 'mobile' | 'tablet' | 'desktop';

export interface UseViewportResult {
  breakpoint: Breakpoint;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

export interface UseKeyboardNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  trapFocus?: boolean;
}

export interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  navigationItems: NavigationItem[];
  currentPath?: string;
  logoSrc?: string;
  logoAlt?: string;
}

export interface LogoProps {
  src?: string;
  alt?: string;
  className?: string;
}

export interface NavigationLinksProps {
  items: NavigationItem[];
  currentPath?: string;
  className?: string;
  variant?: 'horizontal' | 'vertical';
  onLinkClick?: (item: NavigationItem) => void;
}

export interface HamburgerButtonProps {
  isOpen: boolean;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}
