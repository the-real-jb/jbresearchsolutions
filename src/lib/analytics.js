export function trackEvent(category, action, ...details) {
  try {
    window._paq?.push(['trackEvent', category, action, ...details]);
  } catch {
    // Analytics is optional and must never interrupt a visitor action.
  }
}
