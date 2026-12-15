import ServiceLoader from '../../../bootstrap/loaders/ServiceLoader.js';

export default async function GetAddressController(request, response) {
    try {
        const id = Number.parseInt(request.params.id, 10);

        if (!Number.isInteger(id) || id <= 0) {
            return response.status(400).json({ error: 'ID invalido.' });
        }

        const address = await ServiceLoader().addresses.getById(
            id,
            request.user.id
        );

        if (!address) {
            return response.status(404).json({
                error: 'Endereco nao encontrado.'
            });
        }

        return response.json(address);
    } catch (error) {
        console.error('Erro ao buscar endereco:', error);
        return response.status(500).json({
            error: 'Erro interno do servidor.'
        });
    }
}
