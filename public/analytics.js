(() => {
  if (location.hostname !== 'jbresearchsolutions.com' && location.hostname !== 'www.jbresearchsolutions.com') return;

  function trackingUrl(value) {
    if (!value) return '';
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    const campaign = new URLSearchParams();
    for (const [name, value] of url.searchParams) {
      if (/^(utm|mtm)_/.test(name)) campaign.append(name, value);
    }
    const query = campaign.toString();
    return `${url.origin}${url.pathname}${query ? `?${query}` : ''}`;
  }

  const base = 'https://analytics.jbresearchsolutions.com/';
  window._paq = [
    ['disableCookies'],
    ['setTrackerUrl', `${base}matomo.php`],
    ['setSiteId', '1'],
    ['setCustomUrl', trackingUrl(location.href)],
    ['setReferrerUrl', trackingUrl(document.referrer)],
    ['trackPageView'],
  ];

  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = `${base}matomo.js`;
  script.addEventListener('error', () => { delete window._paq; }, { once: true });
  document.head.append(script);
})();
