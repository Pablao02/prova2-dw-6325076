import ServiceLoader from '../../../bootstrap/loaders/ServiceLoader.js';

export default async function ListAddressController(request, response) {
    try {
        const page = Math.max(1, Number.parseInt(request.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, Number.parseInt(request.query.limit, 10) || 10));
        const result = await ServiceLoader().addresses.list(request.user.id, page, limit);
        return response.json({
            data: result.data,
            pagination: { page, limit, total: result.total, totalPages: Math.ceil(result.total / limit) }
        });
    } catch (error) {
        console.error('Erro ao listar enderecos:', error);
        return response.status(500).json({ error: 'Erro interno do servidor.' });
    }
}
