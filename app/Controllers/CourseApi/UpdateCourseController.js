import ServiceLoader from '../../../bootstrap/loaders/ServiceLoader.js';

export default async function UpdateCourseController(request, response) {
    try {
        const id = Number(request.params.id);
        const { name, description } = request.body;

        if (!Number.isInteger(id) || id <= 0) {
            return response.status(400).json({ error: 'ID invalido.' });
        }
        if (typeof name !== 'string' || !name.trim()) {
            return response.status(400).json({ error: 'Nome do curso obrigatorio.' });
        }
        if (name.trim().length > 150) {
            return response.status(400).json({ error: 'Nome do curso muito longo.' });
        }
        if (description !== undefined && description !== null && typeof description !== 'string') {
            return response.status(400).json({ error: 'Descricao invalida.' });
        }

        const course = await ServiceLoader().courses.update(id, { name, description });
        if (!course) return response.status(404).json({ error: 'Curso nao encontrado.' });

        return response.json(course);
    } catch (error) {
        console.error('Erro ao atualizar curso:', error);
        return response.status(500).json({ error: 'Erro interno do servidor.' });
    }
}
