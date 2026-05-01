import { checkValidRequest, checkValidUser } from "../helpers/auth.helper";
import * as controllers from "../controllers";
import { FastifyInstance, FastifyRequest } from "fastify";
import { utils } from "../utils";
import { specialToolDeleteSchema, } from "../schemas/SpecialTool";

async function specialToolRouter(fastify: FastifyInstance) {
    fastify.addHook('preHandler', async (request: FastifyRequest, reply) => {

        checkValidRequest(request, reply);
        await checkValidUser(request, reply);
        return;
    });
    fastify.get('/', {
        config: {
            description: 'Get all special tools',
        },
    },
        controllers.getSpecialTools
    )

    fastify.post(
        '/',
        {
            config: {
                description: 'Add a new special tool',
            },

        },
        controllers.addSpecialTool
    )
    fastify.delete(
        '/',
        {
            config: {
                description: 'Delete special tools',
            },
            preValidation: utils.preValidation(specialToolDeleteSchema),
        },
        controllers.deleteSpecialTools
    )
    fastify.put(
        '/:id',
        {
            config: {
                description: 'Edit a special tool',
            },
            // preValidation: utils.preValidation(toolSchema),
        },
        controllers.editSpecialTool
    )
}

export default specialToolRouter;
