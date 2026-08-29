// Server bootstrap — LOKESH B / StudentSphere API
const app = require('./app');
const env = require('./config/environment');
const logger = require('./utils/logger');
const { prisma } = require('./config/database');

const server = app.listen(env.port, () => {
  logger.info(`StudentSphere API — LOKESH B`, {
    port: env.port,
    environment: env.nodeEnv,
    docs: `http://localhost:${env.port}/api-docs`,
    dashboard: `http://localhost:${env.port}/dashboard`,
  });
  // eslint-disable-next-line no-console
  console.log(`\n[ LB ] LOKESH B — StudentSphere API`);
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${env.port}`);
  // eslint-disable-next-line no-console
  console.log(`API Docs:  http://localhost:${env.port}/api-docs`);
  // eslint-disable-next-line no-console
  console.log(`Dashboard: http://localhost:${env.port}/dashboard\n`);
});

async function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down gracefully`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason: String(reason) });
});

module.exports = server;
