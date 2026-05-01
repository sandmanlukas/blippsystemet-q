import fastify from 'fastify';
import pino from 'pino';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart'
import fastifyStatic from '@fastify/static';
import fastifyWebsocket from '@fastify/websocket';
import path from 'path';

import loadConfig from './config/env.config';
import { utils } from './utils';
import toolRouter from './routes/tool.router';
import userRouter from './routes/user.router';
import teamRouter from './routes/team.router';
import specialToolRouter from './routes/specialTool.router';
import renterRouter from './routes/renter.router';
import transactionRouter from './routes/transaction.router';
import webSocketRouter from './routes/websocket.router';
import adminRouter from './routes/admin.router';
import wishRouter from './routes/wish.router';

loadConfig();

const port = Number(process.env.API_PORT) || 5001;
const host = String(process.env.API_HOST);

const startServer = async () => {
  const server = fastify({
    loggerInstance: pino({ level: process.env.LOG_LEVEL }),
  });

  // Register middlewares
  server.register(fastifyWebsocket, {
    options: {
      clientTracking: true,
    }
  });
  server.register(cors, {
    origin: ['http://localhost:5173','http://localhost:4173', 'https://blipp.cortegen.se', 'https://test-blipp.cortegen.se', 'http://127.94.0.1:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  server.register(helmet, {
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  });
  server.register(multipart, {
    limits: {
      fileSize: 1024 * 1024 * 10,
    },
  });

  // Register routes
  server.register(fastifyStatic, {
    root: path.join(__dirname, '../uploads'),
    prefix: '/uploads/',
  })
  server.register(webSocketRouter, { prefix: '/api/websocket' });
  server.register(userRouter, { prefix: '/api/user' });
  server.register(toolRouter, { prefix: '/api/tool' });
  server.register(specialToolRouter, { prefix: '/api/specialTool' });
  server.register(teamRouter, { prefix: '/api/team' });
  server.register(renterRouter, { prefix: '/api/renter' });
  server.register(transactionRouter, { prefix: '/api/transaction' });
  server.register(wishRouter, { prefix: '/api/wish' });
  server.register(adminRouter, { prefix: '/api/admin' });

  // Set error handler
  server.setErrorHandler((error, _request, reply) => {
    server.log.error(error);
    reply.status(500).send({ error: 'Something went wrong' });
  });



  // Health check route
  server.get('/health', async (_request, reply) => {
    try {
      await utils.healthCheck();
      reply.status(200).send({
        message: 'Health check endpoint success.',
      });
    } catch {
      reply.status(500).send({
        message: 'Health check endpoint failed.',
      });
    }
  });


  // Graceful shutdown
  const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM'];
  signals.forEach((signal) => {
    process.on(signal, async () => {
      try {
        await server.close();
        server.log.error(`Closed application on ${signal}`);
        process.exit(0);
      } catch (err) {
        server.log.error({ err }, `Error closing application on ${signal}`);
        process.exit(1);
      }
    });
  });

  // Start server
  try {
    await server.listen({
      port,
      host,
    });
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

// Handle unhandled rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  process.exit(1);
});

startServer();
