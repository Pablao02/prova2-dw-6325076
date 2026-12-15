import { queues } from '../Queues/Queue.js';
import SaveMessageJob from '../Jobs/SaveMessageJob.js';
import SyncElasticJob from '../Jobs/SyncElasticJob.js';

const handlers = Object.freeze({
    [queues.messages]: SaveMessageJob,
    [queues.elastic]: SyncElasticJob
});

const createWorker = (queueName) => {
    const job = handlers[queueName];

    if (!job) {
        throw new Error(`Fila desconhecida: ${queueName}`);
    }

    return Object.freeze({ queueName, job });
};

export default createWorker;