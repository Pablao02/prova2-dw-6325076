import postgres from '../../database/connections/postgres.js';

const handle = async ({ userId, room, content }) => {
    if (!Number.isInteger(Number(userId)) || !room || !content) {
        throw new Error('Dados inválidos para salvar mensagem.');
    }

    const result = await postgres.query(
        `INSERT INTO chat_messages (user_id, room, content)
         VALUES ($1, $2, $3)
         RETURNING id, user_id, room, content, created_at`,
        [userId, room, content]
    );

    return result.rows[0];
};

export default { handle };
