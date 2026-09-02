// Swagger / OpenAPI configuration — LOKESH B / StudentSphere API
const swaggerJsdoc = require('swagger-jsdoc');
const env = require('./environment');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'StudentSphere API',
      version: env.apiVersion,
      description:
        'LOKESH B — StudentSphere API. Smart Student Records. Powerful Academic Management.',
      contact: { name: 'LOKESH B' },
    },
    servers: [{ url: `http://localhost:${env.port}`, description: 'Local development' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
