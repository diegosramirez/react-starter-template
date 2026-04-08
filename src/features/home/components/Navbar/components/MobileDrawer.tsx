import classNames from 'classnames';
import { useEffect } from 'react';

import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation';
import type { MobileDrawerProps } from '../types';
import { Logo } from './Logo';
import { NavigationLinks } from './NavigationLinks';

export const MobileDrawer = ({
  isOpen,
  onClose,
  navigationItems,
  currentPath,
  logoSrc,
  logoAlt,
}: MobileDrawerProps) => {
  const { containerRef } = useKeyboardNavigation({
    isOpen,
    onClose,
    trapFocus: true,
  });

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Handle backdrop click
  const handleBackdropClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const backdropClasses = classNames('fixed inset-0 z-50 transition-opacity duration-300 ease-in-out', {
    'opacity-100 pointer-events-auto': isOpen,
    'opacity-0 pointer-events-none': !isOpen,
  });

  const drawerClasses = classNames(
    'fixed left-0 top-0 h-full w-80 max-w-sm bg-white dark:bg-gray-900 shadow-xl',
    'transform transition-transform duration-300 ease-in-out',
    'flex flex-col',
    {
      'translate-x-0': isOpen,
      '-translate-x-full': !isOpen,
    },
  );

  return (
    <div className={backdropClasses} aria-hidden={!isOpen}>
      {/* Backdrop */}
      <div
        className='absolute inset-0 bg-black bg-opacity-50'
        aria-label='Close navigation menu'
        role='button'
        tabIndex={0}
        onClick={handleBackdropClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleBackdropClick(e as any);
          }
        }}
      />

      {/* Drawer */}
      <div
        ref={containerRef}
        className={drawerClasses}
        id='mobile-navigation'
        role='navigation'
        aria-label='Mobile navigation'
      >
        {/* Header */}
        <div className='flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700'>
          <Logo src={logoSrc} alt={logoAlt} className='text-lg' />
          <button
            className={classNames(
              'p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100',
              'dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-gray-800',
              'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
              'transition-colors duration-200',
            )}
            aria-label='Close navigation menu'
            type='button'
            onClick={onClose}
          >
            <svg
              className='w-6 h-6'
              fill='none'
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path d='M6 18L18 6M6 6l12 12' />
            </svg>
          </button>
        </div>

        {/* Navigation Content */}
        <div className='flex-1 overflow-y-auto p-4'>
          <NavigationLinks
            items={navigationItems}
            currentPath={currentPath}
            variant='vertical'
            className='space-y-2'
            onLinkClick={onClose}
          />
        </div>

        {/* Footer */}
        <div className='p-4 border-t border-gray-200 dark:border-gray-700'>
          <p className='text-xs text-gray-500 dark:text-gray-400 text-center'>Use ESC key or tap outside to close</p>
        </div>
      </div>
    </div>
  );
};
