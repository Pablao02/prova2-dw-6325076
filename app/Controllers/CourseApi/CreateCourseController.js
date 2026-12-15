import ServiceLoader from '../../../bootstrap/loaders/ServiceLoader.js';

export default async function CreateCourseController(request, response) {
    try {
        const { name, description } = request.body;

        if (typeof name !== 'string' || !name.trim()) {
            return response.status(400).json({
                error: 'Nome do curso obrigatorio.'
            });
        }

        if (name.trim().length > 150) {
            return response.status(400).json({
                error: 'Nome do curso muito longo.'
            });
        }

        if (
            description !== undefined &&
            description !== null &&
            typeof description !== 'string'
        ) {
            return response.status(400).json({
                error: 'Descricao invalida.'
            });
        }

        const course = await ServiceLoader().courses.create({
            name,
            description
        });

        return response.status(201).json(course);
    } catch (error) {
        console.error('Erro ao cadastrar curso:', error);
        return response.status(500).json({
            error: 'Erro interno do servidor.'
        });
    }
}
