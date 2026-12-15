import WebSocketFactory from '../factories/WebSocketFactory.js';

export default function WebSocketLoader(httpServer) {
    return WebSocketFactory(httpServer);
}