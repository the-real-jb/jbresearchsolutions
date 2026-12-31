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

// Shared by the React header and the generated static headers. theme.js runs it.
const icon = path => `<svg aria-hidden="true" viewBox="0 0 16 16"><path d="${path}"></path></svg>`;
export const themeSwitchLabel = 'Dark theme';
export const themeSwitchContent = `<span aria-hidden="true">${icon('M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM8 1v1.2M8 13.8V15M1 8h1.2M13.8 8H15M3 3l.9.9M12.1 12.1l.9.9M3 13l.9-.9M12.1 3.9l.9-.9')}<span>Light</span></span><span aria-hidden="true">${icon('M13.5 9.5A6 6 0 0 1 6.5 2.5 6 6 0 1 0 13.5 9.5Z')}<span>Dark</span></span>`;
