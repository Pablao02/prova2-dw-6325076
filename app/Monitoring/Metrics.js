import client from 'prom-client';

const register = new client.Registry();

client.collectDefaultMetrics({ register });

const httpRequests = new client.Counter({
    name: 'http_requests_total',
    help: 'Total de requisicoes HTTP',
    labelNames: ['method', 'route', 'status'],
    registers: [register]
});

const httpDuration = new client.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duracao das requisicoes HTTP',
    labelNames: ['method', 'route'],
    registers: [register]
});

const cacheHits = new client.Counter({
    name: 'cache_hits_total',
    help: 'Total de consultas atendidas pelo Redis',
    registers: [register]
});

const cacheMisses = new client.Counter({
    name: 'cache_misses_total',
    help: 'Total de consultas que nao estavam no Redis',
    registers: [register]
});

const jobsDispatched = new client.Counter({
    name: 'jobs_dispatched_total',
    help: 'Total de jobs enviados para filas',
    labelNames: ['queue'],
    registers: [register]
});

const metricsMiddleware = (request, response, next) => {
    const end = httpDuration.startTimer();

    response.on('finish', () => {
        const route = request.route?.path || request.path;

        httpRequests.inc({
            method: request.method,
            route,
            status: String(response.statusCode)
        });

        end({ method: request.method, route });
    });

    next();
};

const metricsHandler = async (_request, response) => {
    response.setHeader('Content-Type', register.contentType);
    response.end(await register.metrics());
};

export {
    register,
    cacheHits,
    cacheMisses,
    jobsDispatched,
    metricsMiddleware,
    metricsHandler
};