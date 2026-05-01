import { checkValidRequest, checkValidUser } from "../helpers/auth.helper";
import * as controllers from "../controllers";
import { FastifyInstance, FastifyRequest } from "fastify";
import { utils } from "../utils";
import { massAddSchema, toolDeleteSchema, toolSchema } from "../schemas/Tool";

async function toolRouter(fastify: FastifyInstance) {
    fastify.addHook('preHandler', async (request: FastifyRequest, reply) => {

        checkValidRequest(request, reply);
        await checkValidUser(request, reply);
        return;
    });
    fastify.get('/', {
        config: {
            description: 'Get all tools',
        },
    },
        controllers.getTools
    )
    fastify.get('/columns', {
        config: {
            description: 'Get the columns of the tool table',
        },
    },
        controllers.getToolColumns
    )
    fastify.get('/rented', {
        config: {
            description: 'Get the rented tools of all teams',
        },
    },
        controllers.getAllRentedTools
    )
    fastify.post(
        '/',
        {
            config: {
                description: 'Add a new tool',
            },

            preValidation: utils.preValidation(toolSchema),
        },
        controllers.addTool
    )
    fastify.post(
        '/mass-add',
        {
            config: {
                description: 'Add several new tools',
            },

            preValidation: utils.preValidation(massAddSchema),
        },
        controllers.addSeveralTools
    )
    fastify.delete(
        '/',
        {
            config: {
                description: 'Delete tools',
            },
            preValidation: utils.preValidation(toolDeleteSchema),
        },
        controllers.deleteTools
    )
    fastify.put(
        '/:id',
        {
            config: {
                description: 'Edit a tool',
            },
            preValidation: utils.preValidation(toolSchema),
        },
        controllers.editTool
    )
}

export default toolRouter;
