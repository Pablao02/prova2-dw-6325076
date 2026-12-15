import jwt from 'jsonwebtoken';

export default function AuthMiddleware(request, response, next) {
    try {
        const token = request.cookies?.auth_token;

        if (!token) {
            return response.status(401).json({
                error: 'Autenticacao necessaria.'
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET nao configurado.');
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET);

        if (!Number.isInteger(payload.id)) {
            return response.status(401).json({
                error: 'Token invalido.'
            });
        }

        request.user = {
            id: payload.id,
            email: payload.email
        };

        return next();
    } catch (error) {
        return response.status(401).json({
            error: 'Sessao invalida ou expirada.'
        });
    }
}
