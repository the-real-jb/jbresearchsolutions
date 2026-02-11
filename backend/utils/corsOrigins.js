/**
 * Builds the list of allowed origins for CORS
 * @param {string} envAllowedOrigins - Comma-separated list of extra origins from environment variable
 * @returns {string[]} Array of allowed origins
 */
const getAllowedOrigins = (envAllowedOrigins) => {
  const allowedOrigins = [
    'http://localhost:3000',
    'https://jbresearchsolutions.com',
    'https://www.jbresearchsolutions.com'
  ];

  if (envAllowedOrigins) {
    const extraOrigins = envAllowedOrigins
      .split(',')
      .map(origin => origin.trim())
      .filter(Boolean);
    allowedOrigins.push(...extraOrigins);
  }

  return allowedOrigins;
};

module.exports = { getAllowedOrigins };
