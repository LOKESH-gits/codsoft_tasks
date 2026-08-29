// Express application setup — LOKESH B / StudentSphere API
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const swaggerUi = require('swagger-ui-express');

const env = require('./config/environment');
const swaggerSpec = require('./config/swagger');
const { checkDatabaseConnection } = require('./config/database');
const { apiLimiter } = require('./middleware/rateLimitMiddleware');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');
const { success } = require('./utils/apiResponse');
const logger = require('./utils/logger');

const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const courseRoutes = require('./routes/courseRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();
const startTime = Date.now();

// Security & core middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging (method, url, status, response time)
morgan.token('body-safe', () => '');
app.use(
  morgan((tokens, req, res) => {
    logger.info('request', {
      method: tokens.method(req, res),
      url: tokens.url(req, res),
      status: tokens.status(req, res),
      responseTimeMs: tokens['response-time'](req, res),
    });
    return null; // suppress default stdout line; logger already wrote structured line
  })
);

app.use('/api', apiLimiter);

// Static frontend (dashboard)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Swagger / OpenAPI documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'StudentSphere API Docs — LOKESH B' }));

/**
 * @openapi
 * /api/health:
 *   get:
 *     summary: System health check
 *     tags: [System]
 *     responses:
 *       200: { description: System is healthy }
 */
app.get('/api/health', async (req, res) => {
  const dbConnected = await checkDatabaseConnection();
  return success(res, {
    message: 'System health check',
    data: {
      status: dbConnected ? 'healthy' : 'degraded',
      database: dbConnected ? 'connected' : 'disconnected',
      uptime: Math.floor((Date.now() - startTime) / 1000),
      environment: env.nodeEnv,
      version: env.apiVersion,
      timestamp: new Date().toISOString(),
    },
  });
});

/**
 * @openapi
 * /api/version:
 *   get:
 *     summary: Get API version
 *     tags: [System]
 *     responses:
 *       200: { description: API version }
 */
app.get('/api/version', (req, res) => {
  return success(res, {
    message: 'API version retrieved',
    data: { name: 'StudentSphere API', version: env.apiVersion, author: 'LOKESH B' },
  });
});

// Feature routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/analytics', analyticsRoutes);

// Dashboard fallback routes (serve SPA-style HTML)
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// 404 + centralized error handling (must be last)
app.use('/api', notFoundHandler);
app.use(errorHandler);

module.exports = app;
