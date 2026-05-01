import { checkValidRequest, checkValidUser } from "../helpers/auth.helper";
import * as controllers from "../controllers";
import { FastifyInstance, FastifyRequest } from "fastify";
import { utils } from "../utils";
import { teamCommentSchema, teamDeleteSchema, teamGetByIdSchema, teamSchema, teamUpdateSchema } from "../schemas/Team";
import { massAddSchema } from "../schemas/Tool";

async function teamRouter(fastify: FastifyInstance) {
    fastify.addHook('preHandler', async (request: FastifyRequest, reply) => {

        checkValidRequest(request, reply);
        await checkValidUser(request, reply);
        return;
    });
    fastify.get('/', {
        config: {
            description: 'Get all teams',
        },
    },
        controllers.getTeams
    )
    fastify.get('/:id', {
        config: {
            description: 'Get a team by id',
        },
        preValidation: utils.preValidation(teamGetByIdSchema),
    },
        controllers.getTeamById
    )

    fastify.get('/:id/inventory', {
        config: {
            description: 'Get the current inventory of a team',
        },
        preValidation: utils.preValidation(teamGetByIdSchema),
    },
        controllers.getTeamInventory
    )

    fastify.get('/:id/wishes', {
        config: {
            description: 'Get the current loaned wishes of a team',
        },
        preValidation: utils.preValidation(teamGetByIdSchema),
    },
        controllers.getWishesInventory
    )

    fastify.get('/:id/wish-transactions', {
        config: {
            description: 'Get the current loaned wishes of a team',
        },
        preValidation: utils.preValidation(teamGetByIdSchema),
    },
        controllers.getWishesTransactions
    )
    fastify.get('/wish-transactions', {
        config: {
            description: 'Get the wish transactions of all teams',
        },
    },
        controllers.getAllWishTransactions
    )

    fastify.get('/inventory', {
        config: {
            description: 'Get the current inventory of all teams',
        },
        preValidation: utils.preValidation(teamGetByIdSchema),
    },
        controllers.getAllTeamInventory
    )

    fastify.get('/wish-inventory', {
        config: {
            description: 'Get the current wish inventory of all teams',
        },
        preValidation: utils.preValidation(teamGetByIdSchema),
    },
        controllers.getAllTeamWishInventory
    )

    fastify.get('/:id/transactions', {
        config: {
            description: 'Get the transactions of a team',
        },
        preValidation: utils.preValidation(teamGetByIdSchema),
    },
        controllers.getTeamTransactions
    )
    fastify.get('/columns', {
        config: {
            description: 'Get the columns of the team table',
        },
    },
        controllers.getTeamColumns
    )
    fastify.post(
        '/',
        {
            config: {
                description: 'Add a new team',
            },

            preValidation: utils.preValidation(teamSchema),
        },
        controllers.addTeam
    )
    fastify.post(
        '/comment',
        {
            config: {
                description: 'Add a new team comment',
            },

            preValidation: utils.preValidation(teamCommentSchema),
        },
        controllers.addTeamComment
    )
    fastify.post(
        '/mass-add',
        {
            config: {
                description: 'Add several new teams',
            },

            preValidation: utils.preValidation(massAddSchema),
        },
        controllers.addSeveralTeams
    )
    fastify.delete(
        '/',
        {
            config: {
                description: 'Delete teams',
            },
            preValidation: utils.preValidation(teamDeleteSchema),
        },
        controllers.deleteTeams
    )
    fastify.delete(
        '/comment',
        {
            config: {
                description: 'Delete comments for teams',
            },
            preValidation: utils.preValidation(teamDeleteSchema),
        },
        controllers.deleteTeamsComments
    )
    fastify.put(
        '/',
        {
            config: {
                description: 'Edit a team',
            },
            preValidation: utils.preValidation(teamUpdateSchema),
        },
        controllers.editTeam
    )
}

export default teamRouter;
