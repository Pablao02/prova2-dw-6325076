import postgres from '../../database/connections/postgres.js';
import JobDispatcher from './JobDispatcher.js';

const getById = async (id) => {
    const result = await postgres.query(
        'SELECT * FROM courses WHERE id = $1',
        [id]
    );
    return result.rows[0] || null;
};

const create = async ({ name, description }) => {
    const result = await postgres.query(
        `INSERT INTO courses (name, description)
         VALUES ($1, $2) RETURNING *`,
        [name.trim(), description?.trim() || null]
    );

    const course = result.rows[0];
    await JobDispatcher.dispatchCourseSync(course);
    return course;
};

const list = async (page, limit) => {
    const offset = (page - 1) * limit;
    const [courses, count] = await Promise.all([
        postgres.query(
            'SELECT * FROM courses ORDER BY id LIMIT $1 OFFSET $2',
            [limit, offset]
        ),
        postgres.query('SELECT COUNT(*)::int AS total FROM courses')
    ]);
    return { data: courses.rows, total: count.rows[0].total };
};

const update = async (id, { name, description }) => {
    const result = await postgres.query(
        `UPDATE courses SET name = $1, description = $2, updated_at = NOW()
         WHERE id = $3 RETURNING *`,
        [name.trim(), description?.trim() || null, id]
    );

    const course = result.rows[0];
    if (course) await JobDispatcher.dispatchCourseSync(course);
    return course || null;
};

const remove = async (id) => {
    const result = await postgres.query(
        'DELETE FROM courses WHERE id = $1 RETURNING id',
        [id]
    );

    if (result.rows[0]) {
        await JobDispatcher.dispatchCourseSync({
            id: result.rows[0].id,
            deleted: true
        });
    }

    return result.rows[0] || null;
};

export default { getById, create, list, update, remove };
