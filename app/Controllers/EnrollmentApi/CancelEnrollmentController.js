import postgres from '../../../database/connections/postgres.js';

export default async function CancelEnrollmentController(request, response) {
    try {
        const courseId = Number(request.params.id);

        if (!Number.isInteger(courseId) || courseId <= 0) {
            return response.status(400).json({ error: 'ID do curso invalido.' });
        }

        const result = await postgres.query(
            `DELETE FROM user_courses
             WHERE user_id = $1 AND course_id = $2
             RETURNING user_id, course_id`,
            [request.user.id, courseId]
        );

        if (result.rows.length === 0) {
            return response.status(404).json({ error: 'Matricula nao encontrada.' });
        }

        return response.json({ message: 'Matricula cancelada com sucesso.' });
    } catch (error) {
        console.error('Erro ao cancelar matricula:', error);
        return response.status(500).json({ error: 'Erro interno do servidor.' });
    }
}
