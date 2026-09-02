const swaggerJSDoc = require('swagger-jsdoc');

const swaggerDefinition = {
  openapi: '3.0.3',
  info: {
    title: 'LOKESH B — Nexus Contact Manager API',
    version: '1.0.0',
    description:
      'Secure REST API for managing personal and professional contacts. ' +
      'Built by LOKESH B. Tagline: "Connect. Organize. Secure."',
    contact: { name: 'LOKESH B' },
    license: { name: 'MIT' },
  },
  servers: [
    {
      url: '/api',
      description: 'Current server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          name: { type: 'string', example: 'Lokesh B' },
          email: { type: 'string', example: 'lokesh@example.com' },
          avatar: { type: 'string', example: '' },
          role: { type: 'string', example: 'user' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Contact: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          userId: { type: 'string' },
          firstName: { type: 'string', example: 'Aditi' },
          lastName: { type: 'string', example: 'Sharma' },
          email: { type: 'string', example: 'aditi.sharma@example.com' },
          phone: { type: 'string', example: '+91-9876543210' },
          alternatePhone: { type: 'string', example: '' },
          address: { type: 'string' },
          city: { type: 'string' },
          state: { type: 'string' },
          country: { type: 'string' },
          postalCode: { type: 'string' },
          company: { type: 'string', example: 'Nimbus Technologies' },
          jobTitle: { type: 'string', example: 'Product Designer' },
          website: { type: 'string', example: 'https://example.com' },
          notes: { type: 'string' },
          category: {
            type: 'string',
            enum: ['Personal', 'Professional', 'Family', 'Friends', 'Client', 'Business', 'Other'],
          },
          tags: { type: 'array', items: { type: 'string' } },
          favorite: { type: 'boolean' },
          archived: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          deletedAt: { type: 'string', format: 'date-time', nullable: true },
        },
      },
      ApiError: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          errorCode: { type: 'string' },
        },
      },
      ValidationError: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validation failed' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
      Pagination: {
        type: 'object',
        properties: {
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          totalItems: { type: 'integer', example: 50 },
          totalPages: { type: 'integer', example: 5 },
          hasNextPage: { type: 'boolean', example: true },
          hasPreviousPage: { type: 'boolean', example: false },
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  tags: [
    { name: 'Auth', description: 'Registration, login and session endpoints' },
    { name: 'Contacts', description: 'Contact CRUD, search, filter, sort, pagination' },
    { name: 'Dashboard', description: 'Aggregate statistics for the authenticated user' },
    { name: 'Health', description: 'Service health check' },
  ],
};

const options = {
  swaggerDefinition,
  apis: ['./server/routes/*.js'],
};

module.exports = swaggerJSDoc(options);
