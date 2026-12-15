import postgres from '../../database/connections/postgres.js';

const getById = async (id) => {
    const result = await postgres.query(
        `SELECT id, name, email, profile_image, created_at, updated_at
         FROM users WHERE id = $1`,
        [id]
    );
    return result.rows[0] || null;
};

const create = async ({ name, email, password }) => {
    const result = await postgres.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, profile_image, created_at, updated_at`,
        [name.trim(), email.trim().toLowerCase(), await (await import('bcrypt')).default.hash(password, 12)]
    );
    return result.rows[0];
};

const list = async (page, limit) => {
    const offset = (page - 1) * limit;
    const [users, count] = await Promise.all([
        postgres.query(
            `SELECT id, name, email, profile_image, created_at, updated_at
             FROM users ORDER BY id LIMIT $1 OFFSET $2`,
            [limit, offset]
        ),
        postgres.query('SELECT COUNT(*)::int AS total FROM users')
    ]);
    return { data: users.rows, total: count.rows[0].total };
};

const update = async (id, { name, email }) => {
    const result = await postgres.query(
        `UPDATE users SET name = $1, email = $2, updated_at = NOW()
         WHERE id = $3
         RETURNING id, name, email, profile_image, created_at, updated_at`,
        [name.trim(), email.trim().toLowerCase(), id]
    );
    return result.rows[0] || null;
};

const remove = async (id) => {
    const result = await postgres.query(
        'DELETE FROM users WHERE id = $1 RETURNING id',
        [id]
    );
    return result.rows[0] || null;
};

export default { getById, create, list, update, remove };
