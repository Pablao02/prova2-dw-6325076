import amqp from 'amqplib';

const queues = {
    messages: 'save-message',
    elastic: 'sync-elastic'
};

let connection;
let channel;

const connect = async () => {
    if (channel) return channel;

    const url = process.env.RABBITMQ_URL || 'amqp://rabbitmq-container:5672';

    connection = await amqp.connect(url);
    channel = await connection.createChannel();

    await Promise.all(
        Object.values(queues).map(queue =>
            channel.assertQueue(queue, { durable: true })
        )
    );

    return channel;
};

const publish = async (queue, payload) => {
    const currentChannel = await connect();

    currentChannel.sendToQueue(
        queue,
        Buffer.from(JSON.stringify(payload)),
        { persistent: true, contentType: 'application/json' }
    );
};

export { connect, publish, queues };
