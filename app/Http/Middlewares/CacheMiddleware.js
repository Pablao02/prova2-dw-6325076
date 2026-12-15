import RedisCache from '../../Cache/RedisCache.js';
import {
    cacheHits,
    cacheMisses
} from '../../Monitoring/Metrics.js';

export const cacheList = (ttl = 60) => async (request, response, next) => {
    if (request.method !== 'GET') return next();

    const userId = request.user?.id || 'anonymous';
    const key = `cache:${userId}:${request.originalUrl}`;

    const cached = await RedisCache.get(key);

    if (cached !== null) {
        cacheHits.inc();
        response.setHeader('X-Cache', 'HIT');
        response.type('application/json');
        return response.send(cached);
    }

    cacheMisses.inc();
    response.setHeader('X-Cache', 'MISS');

    const originalSend = response.send.bind(response);

    response.send = body => {
        if (
            response.statusCode >= 200 &&
            response.statusCode < 300 &&
            typeof body === 'string' &&
            response.getHeader('content-type')?.includes('application/json')
        ) {
            void RedisCache.set(key, body, ttl);
        }

        return originalSend(body);
    };

    return next();
};

export const invalidateCache = async (request, response, next) => {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
        await RedisCache.invalidateAll();
    }

    return next();
};