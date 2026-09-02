/**
 * Minimal leveled logger. Keeps a consistent, timestamped format across the
 * app without pulling in a heavier logging library.
 */
const levelPrefix = { info: 'INFO', warn: 'WARN', error: 'ERROR', debug: 'DEBUG' };

const log = (level, ...args) => {
  const prefix = levelPrefix[level] || 'INFO';
  const timestamp = new Date().toISOString();
  // eslint-disable-next-line no-console
  console[level === 'error' ? 'error' : 'log'](`[${timestamp}] [${prefix}]`, ...args);
};

module.exports = {
  info: (...args) => log('info', ...args),
  warn: (...args) => log('warn', ...args),
  error: (...args) => log('error', ...args),
  debug: (...args) => {
    if (process.env.NODE_ENV !== 'production') log('debug', ...args);
  },
};
