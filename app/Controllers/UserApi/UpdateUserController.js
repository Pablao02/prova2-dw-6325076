import ServiceLoader from '../../../bootstrap/loaders/ServiceLoader.js';

export default async function UpdateUserController(request, response) {
    try {
        const id = Number.parseInt(request.params.id, 10);
        const { name, email } = request.body;

        if (!Number.isInteger(id) || id <= 0) {
            return response.status(400).json({ error: 'ID de usuario invalido.' });
        }
        if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim()) {
            return response.status(400).json({ error: 'Nome e e-mail sao obrigatorios.' });
        }

        const user = await ServiceLoader().users.update(id, { name, email });
        if (!user) return response.status(404).json({ error: 'Usuario nao encontrado.' });

        return response.json({ message: 'Usuario atualizado com sucesso.', user });
    } catch (error) {
        console.error('Erro ao atualizar usuario:', error);
        if (error.code === '23505') {
            return response.status(409).json({ error: 'Este e-mail ja esta cadastrado.' });
        }
        return response.status(500).json({ error: 'Erro interno do servidor.' });
    }
}
