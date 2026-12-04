declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

const DEFAULT_TAG_ID = 'GTM-NJ6WQRMV';

let initialized = false;

function getTagId(): string {
  return (import.meta.env.VITE_GA_MEASUREMENT_ID || DEFAULT_TAG_ID).trim();
}

export function initGoogleAnalytics(): void {
  const tagId = getTagId();
  if (!tagId || initialized || typeof window === 'undefined') return;

  initialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer.push(args);
  };

  const isGtm = tagId.startsWith('GTM-');
  if (isGtm) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  }

  window.gtag('js', new Date());
  if (!isGtm) {
    window.gtag('config', tagId, { send_page_view: false });
  }

  const script = document.createElement('script');
  script.async = true;
  script.src = isGtm
    ? `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tagId)}`
    : `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tagId)}`;
  document.head.appendChild(script);
}

export function trackPageView(path: string, title?: string): void {
  const tagId = getTagId();
  if (!tagId || typeof window === 'undefined') return;
  const pageTitle = title ?? document.title;

  if (tagId.startsWith('GTM-')) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'page_view',
      page_path: path,
      page_title: pageTitle,
    });
  }

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_title: pageTitle,
    });
  }
}

export function trackEvent(eventName: string, params?: Record<string, string | number>): void {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}
