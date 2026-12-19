import { Link } from 'react-router-dom';

import { buttonClasses } from './Button';

/**
 * Renders navigation as a single semantic element styled like a button.
 * Never wrap a <button> inside a link.
 */
export default function ButtonLink({
  to,
  href,
  children,
  variant = 'primary',
  size = 'md',
  glow = 'none',
  premiumUnderline = false,
  className = '',
  ...props
}) {
  const classes = buttonClasses({
    variant,
    size,
    glow,
    className: `${premiumUnderline ? 'cta-premium' : ''} ${className}`,
  });

  const content = premiumUnderline ? (
    <span className="cta-premium-label">{children}</span>
  ) : (
    children
  );

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    );
  }

  return (
    <Link to={to} className={classes} {...props}>
      {content}
    </Link>
  );
}
