import postgres from '../../../database/connections/postgres.js';

export default async function MeController(request, response) {
    try {
        const result = await postgres.query(
            `SELECT id, name, email, profile_image, created_at, updated_at
             FROM users
             WHERE id = $1`,
            [request.user.id]
        );

        const user = result.rows[0];

        if (!user) {
            return response.status(404).json({
                error: 'Usuario nao encontrado.'
            });
        }

        return response.json({ user });
    } catch (error) {
        console.error('Erro ao buscar usuario autenticado:', error);

        return response.status(500).json({
            error: 'Erro interno do servidor.'
        });
    }
}
