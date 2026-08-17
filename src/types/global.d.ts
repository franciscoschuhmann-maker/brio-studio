/** dataLayer de Google Tag Manager. Existe siempre; GTM puede no estar activo. */
declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    /**
     * gtag de Google Ads. Opcional a propósito: si la etiqueta está bloqueada
     * por un adblocker, o `analytics.adsId` es null, no existe. Todo el código
     * que la use tiene que contemplar que no esté.
     */
    gtag?: (...args: unknown[]) => void;
    /** Guarda de carga única de la etiqueta. La pone `GoogleAds.astro`. */
    __brioGtagCargado?: boolean;
  }
}

export {};
