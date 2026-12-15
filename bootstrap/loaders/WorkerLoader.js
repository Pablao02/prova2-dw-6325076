import WorkerFactory from '../factories/WorkerFactory.js';

export default function WorkerLoader(queueName) {
    return WorkerFactory(queueName);
}