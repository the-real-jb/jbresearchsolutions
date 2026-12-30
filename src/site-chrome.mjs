export const siteName = 'JB Research Solutions';

export const primaryLinks = [
  ['How it works', '#demo'],
  ['Work Portfolio', '/work/'],
  ['Guides', '/guides/'],
  ['AI News', '/news/'],
  ['Contact', '#contact'],
];

export const footerLinks = [
  ['Engagements', '#offers'], ['Selected work', '/work/'], ['About', '#about'],
  ['Contact', '#contact'], ['Contact privacy', '#contact-privacy'],
  ['GitHub', 'https://github.com/the-real-jb'],
];

export const routeHref = (href, home) => !home && href.startsWith('#') ? `/${href}` : href;
