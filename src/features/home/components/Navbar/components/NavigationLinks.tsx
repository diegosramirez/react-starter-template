import classNames from 'classnames';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import type { NavigationItem, NavigationLinksProps } from '../types';

export const NavigationLinks = ({
  items,
  currentPath,
  className,
  variant = 'horizontal',
  onLinkClick,
}: NavigationLinksProps) => {
  const [loadingItem, setLoadingItem] = useState<string | null>(null);

  const handleLinkClick = (item: NavigationItem) => {
    // Show loading state
    setLoadingItem(item.href);

    // Clear loading state after a short delay
    setTimeout(() => {
      setLoadingItem(null);
    }, 300);

    onLinkClick?.(item);
  };

  const containerClasses = classNames(
    'flex',
    {
      'flex-row space-x-6': variant === 'horizontal',
      'flex-col space-y-4': variant === 'vertical',
    },
    className,
  );

  const getLinkClasses = (item: NavigationItem, isActive: boolean, isLoading: boolean) => {
    return classNames(
      'relative px-3 py-2 text-sm font-medium transition-all duration-200',
      'hover:text-blue-600 focus:text-blue-600',
      'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-opacity-50',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      {
        // Active state styling
        'text-blue-600 font-semibold': isActive,
        'text-gray-700 dark:text-gray-300': !isActive && !isLoading,
        'text-gray-400': isLoading,

        // Variant-specific styling
        'border-b-2 border-transparent': variant === 'horizontal' && !isActive,
        'border-b-2 border-blue-600': variant === 'horizontal' && isActive,
        'bg-blue-50 dark:bg-blue-900/20 rounded-lg': variant === 'vertical' && isActive,
      },
    );
  };

  const renderLoadingSpinner = () => (
    <span className='absolute inset-0 flex items-center justify-center'>
      <svg
        className='animate-spin h-4 w-4 text-current'
        xmlns='http://www.w3.org/2000/svg'
        fill='none'
        viewBox='0 0 24 24'
        aria-hidden='true'
      >
        <circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4' />
        <path
          className='opacity-75'
          fill='currentColor'
          d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
        />
      </svg>
    </span>
  );

  if (!items.length) {
    return <div className={classNames('text-gray-500 text-sm', className)}>No navigation items available</div>;
  }

  return (
    <nav className={containerClasses} role='navigation'>
      {items.map(item => {
        const isActive = currentPath === item.href;
        const isLoading = loadingItem === item.href;
        const linkClasses = getLinkClasses(item, isActive, isLoading);

        const linkContent = (
          <>
            {item.icon && (
              <span className='mr-2 text-gray-500' aria-hidden='true'>
                {/* Icon support removed for security - use icon library instead */}
                📎
              </span>
            )}
            <span className={isLoading ? 'opacity-0' : 'opacity-100'}>{item.label}</span>
            {isLoading && renderLoadingSpinner()}
          </>
        );

        if (item.isExternal) {
          return (
            <a
              key={item.href}
              href={item.href}
              className={linkClasses}
              target='_blank'
              rel='noopener noreferrer'
              aria-current={isActive ? 'page' : undefined}
              onClick={() => handleLinkClick(item)}
            >
              {linkContent}
            </a>
          );
        }

        return (
          <Link
            key={item.href}
            to={item.href}
            className={linkClasses}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => handleLinkClick(item)}
          >
            {linkContent}
          </Link>
        );
      })}
    </nav>
  );
};
