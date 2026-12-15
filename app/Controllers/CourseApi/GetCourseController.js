import ServiceLoader from '../../../bootstrap/loaders/ServiceLoader.js';

export default async function GetCourseController(request, response) {
    try {
        const id = Number(request.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return response.status(400).json({ error: 'ID invalido.' });
        }

        const course = await ServiceLoader().courses.getById(id);

        if (!course) {
            return response.status(404).json({
                error: 'Curso nao encontrado.'
            });
        }

        return response.json(course);
    } catch (error) {
        console.error('Erro ao buscar curso:', error);
        return response.status(500).json({
            error: 'Erro interno do servidor.'
        });
    }
}
