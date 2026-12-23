'use client';

import Link from 'next/link';
import { usePageTransition } from './TransitionProvider';

export default function TransitionLink({ href, onClick, children, ...props }) {
  const { isTransitioning, navigateWithTransition } = usePageTransition();

  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    ) {
      return;
    }
    if (typeof href === 'string' && href.startsWith('/')) {
      e.preventDefault();
      if (isTransitioning) return;
      const x = e.clientX || window.innerWidth / 2;
      const y = e.clientY || 42;
      navigateWithTransition(href, { x, y });
    }
  };

  return (
    <Link href={href} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
