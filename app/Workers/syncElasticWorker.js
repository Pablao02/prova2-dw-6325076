import { connect, queues } from '../Queues/Queue.js';
import SyncElasticJob from '../Jobs/SyncElasticJob.js';

const start = async () => {
    const channel = await connect();
    await channel.prefetch(10);

    console.log('Worker SyncElasticJob aguardando registros...');

    await channel.consume(queues.elastic, async message => {
        if (!message) return;

        try {
            const payload = JSON.parse(message.content.toString());
            await SyncElasticJob.handle(payload);
            channel.ack(message);
            console.log('Registro sincronizado no Elasticsearch:', payload.id);
        } catch (error) {
            console.error('Erro na sincronização:', error.message);
            channel.nack(message, false, true);
        }
    });
};

start().catch(error => {
    console.error('Falha no worker Elasticsearch:', error);
    process.exit(1);
});
