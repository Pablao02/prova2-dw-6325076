import Redis from 'ioredis';

let client;

const getClient = () => {
    if (!client) {
        client = new Redis(process.env.REDIS_URL || 'redis://redis-container:6379', {
            lazyConnect: true,
            maxRetriesPerRequest: 1,
            retryStrategy: () => null
        });

        client.on('error', error => {
            console.error('Redis:', error.message);
        });
    }

    return client;
};

const get = async key => {
    const redis = getClient();

    try {
        if (redis.status === 'wait') await redis.connect();
        return await redis.get(key);
    } catch {
        return null;
    }
};

const set = async (key, value, ttl = 60) => {
    const redis = getClient();

    try {
        if (redis.status === 'wait') await redis.connect();
        await redis.set(key, value, 'EX', ttl);
    } catch (error) {
        console.error('Falha ao gravar cache:', error.message);
    }
};

const invalidateAll = async () => {
    const redis = getClient();

    try {
        if (redis.status === 'wait') await redis.connect();

        let cursor = '0';

        do {
            const [next, keys] = await redis.scan(
                cursor,
                'MATCH',
                'cache:*',
                'COUNT',
                100
            );

            cursor = next;

            if (keys.length) await redis.del(...keys);
        } while (cursor !== '0');
    } catch (error) {
        console.error('Falha ao invalidar cache:', error.message);
    }
};

const close = async () => {
    if (client) {
        await client.quit().catch(() => {});
        client = null;
    }
};

export default { get, set, invalidateAll, close };