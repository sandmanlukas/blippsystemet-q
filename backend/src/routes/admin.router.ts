import { FastifyInstance, FastifyRequest } from 'fastify';
import * as controllers from '../controllers';
import { checkValidAuthUser, checkValidRequest } from '../helpers/auth.helper';

async function adminRouter(fastify: FastifyInstance) {
    fastify.post(
        '/reset',
        {
            config: {
                description: 'Clear the database',
            },
            preHandler: async (request: FastifyRequest, reply) => {
                checkValidRequest(request, reply);
                await checkValidAuthUser(request, reply);
                return;
            },
        },
        controllers.resetDatabase
    )
}

export default adminRouter;