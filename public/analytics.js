(() => {
  if (location.hostname !== 'jbresearchsolutions.com' && location.hostname !== 'www.jbresearchsolutions.com') return;

  const campaignValues = new Map([
    ['utm_source', ['linkedin', 'github', 'email']],
    ['utm_medium', ['social', 'email', 'referral']],
    ['mtm_source', ['linkedin', 'github', 'email']],
    ['mtm_medium', ['social', 'email', 'referral']],
  ]);

  function trackingUrl(value) {
    if (!value) return '';
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    const campaign = new URLSearchParams();
    for (const [name, value] of url.searchParams) {
      if (campaignValues.get(name)?.includes(value) && !campaign.has(name)) campaign.set(name, value);
    }
    const query = campaign.toString();
    return `${url.origin}${url.pathname}${query ? `?${query}` : ''}`;
  }

  const pageUrl = trackingUrl(location.href);
  const referrerUrl = trackingUrl(document.referrer);
  const requestFields = new Set(['idsite', 'rec', 'r', 'h', 'm', 's', '_id', '_idn', 'send_image', 'pv_id', 'action_name', 'e_c', 'e_a', 'e_n']);

  function filterRequest(request) {
    // Matomo can read the live URL separately and append fields after processing the custom URL.
    const filtered = new URLSearchParams();
    for (const [name, value] of new URLSearchParams(request)) {
      if (requestFields.has(name)) filtered.set(name, value);
    }
    filtered.set('url', pageUrl);
    if (referrerUrl) filtered.set('urlref', referrerUrl);
    return filtered.toString();
  }

  const base = 'https://analytics.jbresearchsolutions.com/';
  window._paq = [
    ['disableCookies'],
    ['disablePerformanceTracking'],
    ['disableBrowserFeatureDetection'],
    ['disableCampaignParameters'],
    // Link and heartbeat tracking are opt-in; do not enable them.
    ['setTrackerUrl', `${base}matomo.php`],
    ['setSiteId', '1'],
    ['setCustomUrl', pageUrl],
    ['setReferrerUrl', referrerUrl],
    ['setCustomRequestProcessing', filterRequest],
    ['trackPageView'],
  ];

  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = `${base}matomo.js`;
  script.addEventListener('error', () => { delete window._paq; }, { once: true });
  document.head.append(script);
})();
