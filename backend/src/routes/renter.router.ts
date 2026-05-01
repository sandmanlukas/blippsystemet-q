import { checkValidRequest, checkValidUser } from "../helpers/auth.helper";
import * as controllers from "../controllers";
import { FastifyInstance, FastifyRequest } from "fastify";
import { utils } from "../utils";
import { renterGetByIdSchema } from "../schemas/Renter";

async function renterRouter(fastify: FastifyInstance) {
    fastify.addHook('preHandler', async (request: FastifyRequest, reply) => {

        checkValidRequest(request, reply);
        await checkValidUser(request, reply);
        return;
    });
    fastify.get('/', {
        config: {
            description: 'Get all renters',
        },
    },
        controllers.getRenters
    )
    fastify.get('/:id', {
        config: {
            description: 'Get a renter by id',
        },
        preValidation: utils.preValidation(renterGetByIdSchema),
    },
        controllers.getRenterById
    )
}

export default renterRouter;
