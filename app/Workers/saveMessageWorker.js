import { connect, queues } from '../Queues/Queue.js';
import SaveMessageJob from '../Jobs/SaveMessageJob.js';

const start = async () => {
    const channel = await connect();
    await channel.prefetch(10);

    console.log('Worker SaveMessageJob aguardando mensagens...');

    await channel.consume(queues.messages, async message => {
        if (!message) return;

        try {
            const payload = JSON.parse(message.content.toString());
            await SaveMessageJob.handle(payload);
            channel.ack(message);
            console.log('Mensagem persistida:', payload.room);
        } catch (error) {
            console.error('Erro ao persistir mensagem:', error.message);
            channel.nack(message, false, false);
        }
    });
};

start().catch(error => {
    console.error('Falha no worker de mensagens:', error);
    process.exit(1);
});
