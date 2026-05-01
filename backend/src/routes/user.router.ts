import { FastifyInstance, FastifyRequest } from 'fastify';
import * as controllers from '../controllers';
import { utils } from '../utils';
import { authUserEditSchema, loginSchema, signupSchema, userCreateSchema, userDeleteSchema, userEditSchema, userGetByIdSchema, userGetByRoleSchema } from '../schemas/User';
import { checkValidAuthUser, checkValidRequest, checkValidUser } from '../helpers/auth.helper';
import { massAddSchema } from '../schemas/Tool';

async function userRouter(fastify: FastifyInstance) {
    fastify.post(
        '/login',
        {
            schema: {
                body: {
                    type: 'object',
                    required: ['username', 'password'],
                    properties: {
                        username: { type: 'string' },
                        password: { type: 'string' },
                    },
                },
            },
            config: {
                description: 'User login endpoint',
            },
            preValidation: utils.preValidation(loginSchema),
        },
        controllers.login,
    );

    fastify.post(
        '/signup',
        {
            schema: {
                body: {
                    type: 'object',
                    required: ['username', 'password', 'role'],
                    properties: {
                        username: { type: 'string' },
                        password: { type: 'string', minLength: 8 },
                        role: { type: 'string' },
                    },
                },
            },
            config: {
                description: 'User signup endpoint',
            },
            preValidation: utils.preValidation(signupSchema),
        },
        controllers.signUp,
    );
    fastify.post(
        '/mass-add',
        {
            config: {
                description: 'Add several new users',
            },

            preValidation: utils.preValidation(massAddSchema),
        },
        controllers.addSeveralUsers
    )
    fastify.get(
        '/',
        {
            preHandler: async (request: FastifyRequest, reply) => {
                checkValidRequest(request, reply);
                await checkValidUser(request, reply);
                return;
            },
            config: {
                description: 'Get all users',
            },

        },
        controllers.getUsers
    )
    fastify.get('/auth', {
        preHandler: async (request: FastifyRequest, reply) => {
            checkValidRequest(request, reply);
            await checkValidAuthUser(request, reply);
            return;
        },
        config: {
            description: 'Get signed up users',
        },
    },
        controllers.getAuthUsers
    )
    fastify.get('/:id', {
        preHandler: async (request: FastifyRequest, reply) => {
            checkValidRequest(request, reply);
            await checkValidUser(request, reply);
            return;
        },
        config: {
            description: 'Get a user by id',
        },
        preValidation: utils.preValidation(userGetByIdSchema),
    },
        controllers.getUserById
    )
    fastify.get('/role/:role', {
        preHandler: async (request: FastifyRequest, reply) => {
            checkValidRequest(request, reply);
            await checkValidUser(request, reply);
            return;
        },
        config: {
            description: 'Get a user by role',
        },
        preValidation: utils.preValidation(userGetByRoleSchema),
    },
        controllers.getUserByRole
    )
    fastify.get('/columns', {
        config: {
            description: 'Get the columns of the user table',
        },
    },
        controllers.getUserColumns
    )
    fastify.delete(
        '/',
        {
            preHandler: async (request: FastifyRequest, reply) => {
                checkValidRequest(request, reply);
                await checkValidUser(request, reply);
                return;
            },
            config: {
                description: 'Delete users',
            },
            preValidation: utils.preValidation(userDeleteSchema),
        },
        controllers.deleteUsers
    )
    fastify.delete(
        '/auth',
        {
            preHandler: async (request: FastifyRequest, reply) => {
                checkValidRequest(request, reply);
                await checkValidAuthUser(request, reply);
                return;
            },
            config: {
                description: 'Delete auth users',
            },
            preValidation: utils.preValidation(userDeleteSchema),
        },
        controllers.deleteAuthUsers
    )
    fastify.post(
        '/',
        {
            preHandler: async (request: FastifyRequest, reply) => {
                checkValidRequest(request, reply);
                await checkValidUser(request, reply);
                return;
            },
            schema: { // TODO: Perhaps not necessary since we prevalidate down below
                body: {
                    type: 'object',
                    required: ['name', 'role'],
                    properties: {
                        name: { type: 'string' },
                        role: { type: 'string' },
                    },
                },
            },
            config: {
                description: 'Add a new user',
            },
            preValidation: utils.preValidation(userCreateSchema),
        },
        controllers.addUser
    )
    fastify.put(
        '/',
        {
            preHandler: async (request: FastifyRequest, reply) => {
                checkValidRequest(request, reply);
                await checkValidUser(request, reply);
                return;
            },
            schema: { // TODO: Perhaps not necessary since we prevalidate down below
                body: {
                    type: 'object',
                    required: ['name', 'role'],
                    properties: {
                        name: { type: 'string' },
                        role: { type: 'string' },
                    },
                },
            },
            config: {
                description: 'Edit a user',
            },
            preValidation: utils.preValidation(userEditSchema),
        },
        controllers.editUser
    )
    fastify.put(
        '/auth',
        {
            preHandler: async (request: FastifyRequest, reply) => {
                checkValidRequest(request, reply);
                await checkValidAuthUser(request, reply);
                return;
            },
            config: {
                description: 'Edit a user',
            },
            preValidation: utils.preValidation(authUserEditSchema),
        },
        controllers.editAuthUser
    )

}

export default userRouter;