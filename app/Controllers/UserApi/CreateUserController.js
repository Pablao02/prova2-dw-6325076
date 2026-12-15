import ServiceLoader from '../../../bootstrap/loaders/ServiceLoader.js';

export default async function CreateUserController(request, response) {
    try {
        const { name, email, password } = request.body;
        const errors = [];

        if (typeof name !== 'string' || !name.trim()) {
            errors.push('Nome obrigatorio.');
        }

        if (typeof email !== 'string' || !email.trim()) {
            errors.push('E-mail obrigatorio.');
        }

        if (typeof password !== 'string' || password.length < 8) {
            errors.push('A senha deve ter pelo menos 8 caracteres.');
        }

        if (errors.length > 0) {
            return response.status(400).json({ errors });
        }

        const user = await ServiceLoader().users.create({
            name,
            email,
            password
        });

        return response.status(201).json({
            message: 'Usuario cadastrado com sucesso.',
            user
        });
    } catch (error) {
        console.error('Erro ao cadastrar usuario:', error);

        if (error.code === '23505') {
            return response.status(409).json({
                error: 'Este e-mail ja esta cadastrado.'
            });
        }

        return response.status(500).json({
            error: 'Erro interno do servidor.'
        });
    }
}
