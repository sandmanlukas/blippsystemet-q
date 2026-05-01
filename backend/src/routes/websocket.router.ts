import { checkValidWebSocketRequest } from "../helpers/auth.helper";
import { FastifyInstance, FastifyRequest } from "fastify";

import '@fastify/websocket';
import { WebSocketServer } from 'ws';

declare module 'fastify' {
    interface FastifyInstance {
        websocketServer: WebSocketServer;
    }
}

async function webSocketRouter(fastify: FastifyInstance) {
    fastify.addHook('preValidation', async (request: FastifyRequest, reply) => {
        const token = (request.query as { token?: string }).token ?? '';
        checkValidWebSocketRequest(token, reply);
        return;
    })
    fastify.get('/', {
        websocket: true
    }, (socket, _request: FastifyRequest) => {
        socket.on('message', message => {
            fastify.websocketServer.clients.forEach(client => {
                if (client.readyState === WebSocket.OPEN) {
                    client.send(message);
                }
            });
        });
        socket.on('open', () => {
            console.log('WebSocket connection opened');
        });

        socket.on('error', (error) => {
            console.error('WebSocket error:', error);
        });

        socket.on('close', () => {
            console.log('WebSocket connection closed');
        });
    },
    )
}

export default webSocketRouter;
