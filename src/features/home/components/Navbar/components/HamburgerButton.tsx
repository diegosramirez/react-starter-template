import classNames from 'classnames';

import type { HamburgerButtonProps } from '../types';

export const HamburgerButton = ({ isOpen, onClick, disabled = false, className }: HamburgerButtonProps) => {
  const buttonClasses = classNames(
    'relative w-10 h-10 bg-white rounded-lg shadow-lg',
    'flex items-center justify-center',
    'transition-all duration-200 ease-in-out',
    'hover:bg-gray-50 focus:bg-gray-50',
    'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    className,
  );

  const lineClasses = 'block absolute h-0.5 w-5 bg-gray-700 transition-all duration-200 ease-in-out';

  return (
    <button
      className={buttonClasses}
      disabled={disabled}
      aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
      aria-expanded={isOpen}
      aria-controls='mobile-navigation'
      type='button'
      onClick={onClick}
    >
      {/* Top line */}
      <span className={classNames(lineClasses, isOpen ? 'rotate-45 translate-y-0' : '-translate-y-1.5')} />
      {/* Middle line */}
      <span className={classNames(lineClasses, isOpen ? 'opacity-0' : 'opacity-100')} />
      {/* Bottom line */}
      <span className={classNames(lineClasses, isOpen ? '-rotate-45 translate-y-0' : 'translate-y-1.5')} />
    </button>
  );
};
