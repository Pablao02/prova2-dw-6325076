import postgres from '../../database/connections/postgres.js';

const getById = async (id, userId) => {
    const result = await postgres.query(
        'SELECT * FROM addresses WHERE id = $1 AND user_id = $2',
        [id, userId]
    );
    return result.rows[0] || null;
};

const create = async ({ userId, name, district, city }) => {
    const result = await postgres.query(
        `INSERT INTO addresses (user_id, name, district, city)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [userId, name.trim(), district.trim(), city.trim()]
    );
    return result.rows[0];
};

const list = async (userId, page, limit) => {
    const offset = (page - 1) * limit;
    const [addresses, count] = await Promise.all([
        postgres.query(
            `SELECT * FROM addresses WHERE user_id = $1
             ORDER BY id LIMIT $2 OFFSET $3`,
            [userId, limit, offset]
        ),
        postgres.query(
            'SELECT COUNT(*)::int AS total FROM addresses WHERE user_id = $1',
            [userId]
        )
    ]);
    return { data: addresses.rows, total: count.rows[0].total };
};

const update = async (id, userId, { name, district, city }) => {
    const result = await postgres.query(
        `UPDATE addresses
         SET name = $1, district = $2, city = $3, updated_at = NOW()
         WHERE id = $4 AND user_id = $5 RETURNING *`,
        [name.trim(), district.trim(), city.trim(), id, userId]
    );
    return result.rows[0] || null;
};

const remove = async (id, userId) => {
    const result = await postgres.query(
        'DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, userId]
    );
    return result.rows[0] || null;
};

export default { getById, create, list, update, remove };
