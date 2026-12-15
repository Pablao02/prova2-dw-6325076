import ServiceLoader from '../../../bootstrap/loaders/ServiceLoader.js';

export default async function DeleteAddressController(request, response) {
    try {
        const id = Number.parseInt(request.params.id, 10);
        if (!Number.isInteger(id) || id <= 0) {
            return response.status(400).json({ error: 'ID invalido.' });
        }

        const address = await ServiceLoader().addresses.remove(id, request.user.id);
        if (!address) return response.status(404).json({ error: 'Endereco nao encontrado.' });

        return response.status(204).send();
    } catch (error) {
        console.error('Erro ao excluir endereco:', error);
        return response.status(500).json({ error: 'Erro interno do servidor.' });
    }
}
