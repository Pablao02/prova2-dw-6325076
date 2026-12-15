import createWorker from '../../app/Workers/WorkerFactory.js';

export default function WorkerFactory(queueName) {
    return createWorker(queueName);
}