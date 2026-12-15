import { Server } from 'socket.io';

export default function WebSocketFactory(httpServer) {
    return new Server(httpServer, {
        cors: {
            origin: process.env.FRONTEND_ORIGIN || 'http://localhost:8081',
            credentials: true
        }
    });
}