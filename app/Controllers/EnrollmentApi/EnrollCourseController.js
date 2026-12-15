import postgres from '../../../database/connections/postgres.js';

export default async function EnrollCourseController(request, response) {
    try {
        const courseId = Number(request.params.id);

        if (!Number.isInteger(courseId) || courseId <= 0) {
            return response.status(400).json({ error: 'ID do curso invalido.' });
        }

        const course = await postgres.query(
            'SELECT id FROM courses WHERE id = $1',
            [courseId]
        );

        if (course.rows.length === 0) {
            return response.status(404).json({ error: 'Curso nao encontrado.' });
        }

        const result = await postgres.query(
            `INSERT INTO user_courses (user_id, course_id)
             VALUES ($1, $2)
             ON CONFLICT (user_id, course_id) DO NOTHING
             RETURNING user_id, course_id, enrolled_at`,
            [request.user.id, courseId]
        );

        if (result.rows.length === 0) {
            return response.status(409).json({ error: 'Usuario ja matriculado neste curso.' });
        }

        return response.status(201).json({
            message: 'Matricula realizada com sucesso.',
            enrollment: result.rows[0]
        });
    } catch (error) {
        console.error('Erro ao matricular usuario:', error);
        return response.status(500).json({ error: 'Erro interno do servidor.' });
    }
}
