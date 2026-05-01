import { checkValidRequest, checkValidUser } from "../helpers/auth.helper";
import * as controllers from "../controllers";
import { FastifyInstance, FastifyRequest } from "fastify";
import { utils } from "../utils";
import { transactionSchema, wishTransactionSchema } from "../schemas/Transaction";

async function transactionRouter(fastify: FastifyInstance) {
    fastify.addHook('preHandler', async (request: FastifyRequest, reply) => {

        checkValidRequest(request, reply);
        await checkValidUser(request, reply);
        return;
    });
    fastify.get('/', {
        config: {
            description: 'Get all transactions',
        },
    },
        controllers.getTransactions
    )
    fastify.get('/stats/top-tools', {
        config: {
            description: 'Get the top used tools in all transactions',
        },
    },
        controllers.getTopTools
    )
    fastify.get('/stats/least-used-tools', {
        config: {
            description: 'Get the least used tools in all transactions',
        },
    },
        controllers.getLeastUsedTools
    )
    fastify.get('/stats/top-teams', {
        config: {
            description: 'Get the top teams in all transactions',
        },
    },
        controllers.getTopTeams
    )
    fastify.get('/stats/transaction-times', {
        config: {
            description: 'Get the number of transactions per interval',
        },
    },
        controllers.getTransactionTimes
    )
    fastify.post(
        '/',
        {
            config: {
                description: 'Add a new transaction',
            },

            preValidation: utils.preValidation(transactionSchema),
        },
        controllers.addTransaction
    )

    fastify.post(
        '/wish',
        {
            config: {
                description: 'Add a new wish transaction',
            },

            preValidation: utils.preValidation(wishTransactionSchema),
        },
        controllers.addWishTransaction
    )
}

export default transactionRouter;
