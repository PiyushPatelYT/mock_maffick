'use client';

import React from 'react';
import Link, { LinkProps } from 'next/link';
import { useSliceTransition } from './TransitionProvider';

type TransitionLinkProps = LinkProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    children: React.ReactNode;
  };

export default function TransitionLink({
  href,
  target,
  onClick,
  children,
  ...props
}: TransitionLinkProps) {
  const { isTransitioning, navigateWithTransition } = useSliceTransition();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      target === '_blank'
    ) {
      return;
    }

    if (typeof href === 'string' && href.startsWith('/')) {
      e.preventDefault();
      if (isTransitioning) return;
      navigateWithTransition(href);
    }
  };

  return (
    <Link href={href} target={target} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
