import ServiceLoader from '../../../bootstrap/loaders/ServiceLoader.js';

export default async function DeleteUserController(request, response) {
    try {
        const id = Number.parseInt(request.params.id, 10);
        if (!Number.isInteger(id) || id <= 0) {
            return response.status(400).json({ error: 'ID de usuario invalido.' });
        }

        const user = await ServiceLoader().users.remove(id);
        if (!user) return response.status(404).json({ error: 'Usuario nao encontrado.' });

        return response.status(204).send();
    } catch (error) {
        console.error('Erro ao excluir usuario:', error);
        return response.status(500).json({ error: 'Erro interno do servidor.' });
    }
}
