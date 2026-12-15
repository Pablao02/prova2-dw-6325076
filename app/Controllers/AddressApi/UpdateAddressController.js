import ServiceLoader from '../../../bootstrap/loaders/ServiceLoader.js';

export default async function UpdateAddressController(request, response) {
    try {
        const id = Number.parseInt(request.params.id, 10);
        const { name, district, city } = request.body;

        if (!Number.isInteger(id) || id <= 0) {
            return response.status(400).json({ error: 'ID invalido.' });
        }
        if (
            typeof name !== 'string' || !name.trim() ||
            typeof district !== 'string' || !district.trim() ||
            typeof city !== 'string' || !city.trim()
        ) {
            return response.status(400).json({ error: 'Nome, bairro e cidade sao obrigatorios.' });
        }

        const address = await ServiceLoader().addresses.update(id, request.user.id, { name, district, city });
        if (!address) return response.status(404).json({ error: 'Endereco nao encontrado.' });

        return response.json(address);
    } catch (error) {
        console.error('Erro ao atualizar endereco:', error);
        return response.status(500).json({ error: 'Erro interno do servidor.' });
    }
}
