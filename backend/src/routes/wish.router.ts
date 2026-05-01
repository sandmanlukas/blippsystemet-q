import { checkValidRequest, checkValidUser } from "../helpers/auth.helper";
import * as controllers from "../controllers";
import { FastifyInstance, FastifyRequest } from "fastify";
import { utils } from "../utils";
import { editWishSchema, wishDeleteSchema, wishSchema } from "../schemas/Wish";

async function wishRouter(fastify: FastifyInstance) {
    fastify.addHook('preHandler', async (request: FastifyRequest, reply) => {

        checkValidRequest(request, reply);
        await checkValidUser(request, reply);
        return;
    });
    fastify.get('/', {
        config: {
            description: 'Get all wishes',
        },
    },
        controllers.getWishes
    )
    fastify.get('/loaned', {
        config: {
            description: 'Get all loaned wishes',
        },
    },
        controllers.getLoanedWishes
    )
    fastify.get('/:id', {
        config: {
            description: 'Get all wishes for a specific team',
        },
    },
        controllers.getWishesFromTeam
    )
    fastify.post(
        '/',
        {
            config: {
                description: 'Add new wishes',
            },

            preValidation: utils.preValidation(wishSchema),
        },
        controllers.addWishes
    )
    fastify.delete(
        '/',
        {
            config: {
                description: 'Delete wishs',
            },
            preValidation: utils.preValidation(wishDeleteSchema),
        },
        controllers.deleteWishes
    )
    fastify.put(
        '/:id',
        {
            config: {
                description: 'Edit a wish',
            },
            preValidation: utils.preValidation(editWishSchema),
        },
        controllers.editWish
    )
}

export default wishRouter;
