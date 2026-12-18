'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const modules = [['/', 'Training'], ['/routines', 'Routines'], ['/stretches', 'Stretches'], ['/diet', 'Diet']] as const;

export function ProductNav() {
  const path = usePathname().replace(/\/$/, '') || '/';
  return <nav className="productNav" aria-label="Product">{modules.map(([url, title]) =>
    <Link key={url} href={url} aria-current={path === url ? 'page' : undefined}>{title}</Link>
  )}</nav>;
}
