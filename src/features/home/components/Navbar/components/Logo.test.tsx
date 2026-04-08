import '@testing-library/jest-dom';

import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

import { Logo } from './Logo';

const renderLogo = (props = {}) => {
  return render(
    <BrowserRouter>
      <Logo {...props} />
    </BrowserRouter>,
  );
};

describe('Logo', () => {
  it('renders with default text logo when no src is provided', () => {
    renderLogo({ alt: 'Test Logo' });

    expect(screen.getByText(/react starter/i)).toBeInTheDocument();
    expect(screen.getByText('.')).toBeInTheDocument();
  });

  it('renders image logo when src is provided', () => {
    const logoSrc = '/test-logo.png';
    const logoAlt = 'Test Company Logo';

    renderLogo({ src: logoSrc, alt: logoAlt });

    const image = screen.getByAltText(logoAlt);
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', logoSrc);
  });

  it('uses default alt text when none provided', () => {
    renderLogo({ src: '/logo.png' });

    expect(screen.getByAltText('Logo')).toBeInTheDocument();
  });

  it('renders as a link to homepage', () => {
    renderLogo({ alt: 'Test Logo' });

    const link = screen.getByLabelText(/test logo.*go to homepage/i);
    expect(link).toHaveAttribute('href', '/');
  });

  it('applies custom className', () => {
    const customClass = 'custom-logo-class';
    renderLogo({ className: customClass });

    const link = screen.getByRole('link');
    expect(link).toHaveClass(customClass);
  });

  it('has proper accessibility attributes', () => {
    const logoAlt = 'Company Logo';
    renderLogo({ alt: logoAlt });

    const link = screen.getByLabelText(`${logoAlt} - Go to homepage`);
    expect(link).toHaveAttribute('aria-label', `${logoAlt} - Go to homepage`);
  });

  it('has proper focus styles', () => {
    renderLogo();

    const link = screen.getByRole('link');
    expect(link).toHaveClass('focus:outline-none', 'focus:ring-2', 'focus:ring-blue-500');
  });

  it('has hover transition effects', () => {
    renderLogo();

    const link = screen.getByRole('link');
    expect(link).toHaveClass('hover:opacity-80', 'transition-opacity', 'duration-200');
  });

  it('applies correct image sizing classes when using image logo', () => {
    renderLogo({ src: '/logo.png', alt: 'Logo' });

    const image = screen.getByAltText('Logo');
    expect(image).toHaveClass('h-8', 'w-auto');
  });

  it('handles long alt text correctly', () => {
    const longAlt = 'This is a very long alt text for testing purposes to ensure accessibility';
    renderLogo({ alt: longAlt });

    const link = screen.getByLabelText(`${longAlt} - Go to homepage`);
    expect(link).toBeInTheDocument();
  });

  it('renders text logo with proper styling', () => {
    renderLogo();

    const textSpan = screen.getByText(/react starter/i);
    expect(textSpan).toHaveClass('text-xl', 'font-bold', 'text-gray-900', 'dark:text-white');

    const dotSpan = screen.getByText('.');
    expect(dotSpan).toHaveClass('text-blue-600');
  });
});
