import classNames from 'classnames';
import { Link } from 'react-router-dom';

import type { LogoProps } from '../types';

export const Logo = ({ src, alt = 'Logo', className }: LogoProps) => {
  const logoClasses = classNames(
    'flex items-center justify-start h-full transition-opacity duration-200',
    'hover:opacity-80 focus:opacity-80 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
    className,
  );

  const content = src ? (
    <img src={src} alt={alt} className='h-8 w-auto' />
  ) : (
    <span className='text-xl font-bold text-gray-900 dark:text-white'>
      React Starter<span className='text-blue-600'>.</span>
    </span>
  );

  return (
    <Link to='/' className={logoClasses} aria-label={`${alt} - Go to homepage`}>
      {content}
    </Link>
  );
};
