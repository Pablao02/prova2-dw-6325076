import 'dotenv/config';
import http from 'node:http';
import express from 'express';
import jwt from 'jsonwebtoken';
import postgres from './database/connections/postgres.js';
import JobDispatcher from './app/Services/JobDispatcher.js';
import ChatEvent from './app/Events/ChatEvent.js';
import WebSocketLoader from './bootstrap/loaders/WebSocketLoader.js';

const app = express();
const server = http.createServer(app);
const io = WebSocketLoader(server);

const parseCookies = (header = '') => Object.fromEntries(
    header.split(';').map(part => {
        const separator = part.indexOf('=');
        if (separator < 0) return ['', ''];
        return [
            part.slice(0, separator).trim(),
            decodeURIComponent(part.slice(separator + 1).trim())
        ];
    }).filter(([key]) => key)
);

io.use((socket, next) => {
    try {
        const token = parseCookies(socket.handshake.headers.cookie).auth_token;

        if (!token || !process.env.JWT_SECRET) {
            return next(new Error('Não autenticado.'));
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET);

        if (!Number.isInteger(payload.id)) {
            return next(new Error('Token inválido.'));
        }

        socket.user = { id: payload.id, email: payload.email };
        return next();
    } catch {
        return next(new Error('Sessão inválida.'));
    }
});

io.on('connection', socket => {
    socket.on('chat:join', async (payload, callback = () => {}) => {
        try {
            const courseId = Number(payload?.courseId);

            if (!Number.isInteger(courseId) || courseId < 1) {
                return callback({ error: 'Curso inválido.' });
            }

            const membership = await postgres.query(
                `SELECT 1 FROM user_courses
                 WHERE user_id = $1 AND course_id = $2`,
                [socket.user.id, courseId]
            );

            if (!membership.rowCount) {
                return callback({ error: 'Você não está matriculado neste curso.' });
            }

            const room = `course:${courseId}`;
            await ChatEvent.joinRoom(socket, room);
            callback({ success: true, room });
        } catch (error) {
            callback({ error: error.message });
        }
    });

    socket.on('chat:message', async (payload, callback = () => {}) => {
        try {
            const courseId = Number(payload?.courseId);
            const content = String(payload?.content || '').trim();
            const room = `course:${courseId}`;

            if (!Number.isInteger(courseId) || !content || content.length > 2000) {
                return callback({ error: 'Mensagem inválida.' });
            }

            if (!socket.rooms.has(room)) {
                return callback({ error: 'Entre na sala antes de enviar mensagens.' });
            }

            await JobDispatcher.dispatchMessage({
                userId: socket.user.id,
                room,
                content
            });

            const message = {
                userId: socket.user.id,
                room,
                content,
                createdAt: new Date().toISOString()
            };

            ChatEvent.broadcastMessage(io, room, message);
            callback({ success: true });
        } catch (error) {
            callback({ error: error.message });
        }
    });

    socket.on('chat:typing', payload => {
        const courseId = Number(payload?.courseId);
        const room = `course:${courseId}`;

        if (Number.isInteger(courseId) && socket.rooms.has(room)) {
            ChatEvent.broadcastTyping(
                io,
                room,
                socket.user.id,
                Boolean(payload?.isTyping)
            );
        }
    });
});

app.get('/health', (_request, response) => {
    response.json({ status: 'ok', service: 'websocket' });
});

const port = Number(process.env.WEBSOCKET_PORT || 3001);

server.listen(port, () => {
    console.log(`WebSocket ativo na porta ${port}`);
});