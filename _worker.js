import 'dotenv/config';
import { connect } from './app/Queues/Queue.js';
import WorkerLoader from './bootstrap/loaders/WorkerLoader.js';

const argument = process.argv.find(value => value.startsWith('--queue='));
const queueName = argument?.split('=')[1];

if (!queueName) {
    throw new Error('Informe --queue=save-message ou --queue=sync-elastic');
}

const { job } = WorkerLoader(queueName);
const channel = await connect();

await channel.prefetch(10);

console.log(`Worker ativo na fila ${queueName}`);

await channel.consume(queueName, async message => {
    if (!message) return;

    try {
        const payload = JSON.parse(message.content.toString());
        await job.handle(payload);
        channel.ack(message);
    } catch (error) {
        console.error(`Falha na fila ${queueName}:`, error.message);
        channel.nack(message, false, queueName === 'sync-elastic');
    }
});