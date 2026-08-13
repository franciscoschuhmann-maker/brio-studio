/** dataLayer de Google Tag Manager. Existe siempre; GTM puede no estar activo. */
declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export {};
