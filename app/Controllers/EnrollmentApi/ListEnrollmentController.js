import postgres from '../../../database/connections/postgres.js';

export default async function ListEnrollmentController(request, response) {
    try {
        const page = Math.max(1, Number.parseInt(request.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, Number.parseInt(request.query.limit, 10) || 10));
        const offset = (page - 1) * limit;

        const [enrollments, count] = await Promise.all([
            postgres.query(
                `SELECT c.id, c.name, c.description, uc.enrolled_at
                 FROM user_courses uc
                 INNER JOIN courses c ON c.id = uc.course_id
                 WHERE uc.user_id = $1
                 ORDER BY c.id
                 LIMIT $2 OFFSET $3`,
                [request.user.id, limit, offset]
            ),
            postgres.query(
                'SELECT COUNT(*) FROM user_courses WHERE user_id = $1',
                [request.user.id]
            )
        ]);

        const total = Number(count.rows[0].count);

        return response.json({
            data: enrollments.rows,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Erro ao listar matriculas:', error);
        return response.status(500).json({ error: 'Erro interno do servidor.' });
    }
}
