import ServiceLoader from '../../../bootstrap/loaders/ServiceLoader.js';

export default async function CreateAddressController(request, response) {
    try {
        const { name, district, city } = request.body;
        const errors = [];

        if (typeof name !== 'string' || !name.trim()) {
            errors.push('Nome obrigatorio.');
        }

        if (typeof district !== 'string' || !district.trim()) {
            errors.push('Bairro obrigatorio.');
        }

        if (typeof city !== 'string' || !city.trim()) {
            errors.push('Cidade obrigatoria.');
        }

        if (errors.length > 0) {
            return response.status(400).json({ errors });
        }

        const address = await ServiceLoader().addresses.create({
            userId: request.user.id,
            name,
            district,
            city
        });

        return response.status(201).json(address);
    } catch (error) {
        console.error('Erro ao cadastrar endereco:', error);
        return response.status(500).json({
            error: 'Erro interno do servidor.'
        });
    }
}
