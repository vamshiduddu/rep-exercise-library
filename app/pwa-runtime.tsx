'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const paths = new Set(['/', '/routines/', '/stretches/', '/diet/']);
const canonicalPath = (path: string) => path.endsWith('/') ? path : path + '/';

export function PwaRuntime() {
  const pathname = usePathname();

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    // The HTML shell is refreshed by the worker; the worker script itself must not get stale.
    void navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => {});
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const path = canonicalPath(pathname);
    if (!paths.has(path)) return;
    let cancelled = false;
    const warm = (worker: ServiceWorker | null) => {
      if (!cancelled && worker) worker.postMessage({ type: 'WARM_PUBLIC_ROUTE', path });
    };
    const onController = () => warm(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', onController);
    window.addEventListener('online', onController);
    void navigator.serviceWorker.ready.then(registration => warm(registration.active));
    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener('controllerchange', onController);
      window.removeEventListener('online', onController);
    };
  }, [pathname]);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const navigateOffline = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
          || navigator.onLine || !navigator.serviceWorker.controller || !(event.target instanceof Element)) return;
      const anchor = event.target.closest<HTMLAnchorElement>('nav.productNav a[href]');
      if (!anchor || anchor.target || anchor.hasAttribute('download')) return;
      const url = new URL(anchor.href);
      if (url.origin !== location.origin || !paths.has(canonicalPath(url.pathname))) return;
      // The offline cache holds public page navigations, not Next.js flight responses.
      event.preventDefault();
      location.assign(url.href);
    };
    document.addEventListener('click', navigateOffline, true);
    return () => document.removeEventListener('click', navigateOffline, true);
  }, []);

  return null;
}
