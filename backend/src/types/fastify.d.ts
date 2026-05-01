import 'fastify';

declare module 'fastify' {
  interface FastifyContextConfig {
    description?: string;
  }
}
