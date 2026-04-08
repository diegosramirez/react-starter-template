import classNames from 'classnames';
import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { HamburgerButton } from './components/HamburgerButton';
import { Logo } from './components/Logo';
import { MobileDrawer } from './components/MobileDrawer';
import { NavigationLinks } from './components/NavigationLinks';
import { useViewport } from './hooks/useViewport';
import type { NavbarProps } from './types';

export const Navbar = ({ navigationItems, logoSrc, logoAlt, currentPath }: NavbarProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const { isMobile, isDesktop } = useViewport();
  const location = useLocation();

  // Use current path from router if not provided
  const activePath = currentPath || location.pathname;

  // Memoize navigation items to prevent unnecessary re-renders
  const memoizedItems = useMemo(() => navigationItems, [navigationItems]);

  // Handle mobile menu toggle with transition state
  const handleMobileMenuToggle = () => {
    if (isTransitioning) return;

    setIsTransitioning(true);
    setIsMobileMenuOpen(!isMobileMenuOpen);

    // Reset transition state after animation
    setTimeout(() => {
      setIsTransitioning(false);
    }, 300);
  };

  const handleMobileMenuClose = () => {
    if (isTransitioning) return;

    setIsTransitioning(true);
    setIsMobileMenuOpen(false);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 300);
  };

  // Close mobile menu when switching to desktop view
  useEffect(() => {
    if (isDesktop && isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  }, [isDesktop, isMobileMenuOpen]);

  const navClasses = classNames(
    'relative z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700',
    'shadow-sm transition-shadow duration-200',
  );

  const containerClasses = classNames(
    'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
    'flex items-center justify-between h-16',
  );

  return (
    <>
      <nav className={navClasses} role='navigation' aria-label='Main navigation'>
        <div className={containerClasses}>
          {/* Logo */}
          <div className='flex-shrink-0'>
            <Logo src={logoSrc} alt={logoAlt} />
          </div>

          {/* Desktop Navigation */}
          {!isMobile && (
            <div className='hidden md:flex md:items-center md:space-x-8'>
              <NavigationLinks items={memoizedItems} currentPath={activePath} variant='horizontal' />
            </div>
          )}

          {/* Mobile Hamburger Button */}
          {isMobile && (
            <div className='md:hidden'>
              <HamburgerButton isOpen={isMobileMenuOpen} disabled={isTransitioning} onClick={handleMobileMenuToggle} />
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Drawer */}
      {isMobile && (
        <MobileDrawer
          isOpen={isMobileMenuOpen}
          navigationItems={memoizedItems}
          currentPath={activePath}
          logoSrc={logoSrc}
          logoAlt={logoAlt}
          onClose={handleMobileMenuClose}
        />
      )}
    </>
  );
};

export default Navbar;
