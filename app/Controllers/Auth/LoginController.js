import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import postgres from '../../../database/connections/postgres.js';

export default async function LoginController(request, response) {
    try {
        const { email, password } = request.body;

        if (
            typeof email !== 'string' ||
            !email.trim() ||
            typeof password !== 'string' ||
            !password
        ) {
            return response.status(400).json({
                error: 'E-mail e senha sao obrigatorios.'
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET nao configurado.');
        }

        const result = await postgres.query(
            `SELECT id, name, email, password_hash, profile_image
             FROM users
             WHERE email = $1`,
            [email.trim().toLowerCase()]
        );

        const user = result.rows[0];

        if (!user) {
            return response.status(401).json({
                error: 'E-mail ou senha incorretos.'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return response.status(401).json({
                error: 'E-mail ou senha incorretos.'
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );

        const isProduction = process.env.NODE_ENV === 'production';

        response.cookie('auth_token', token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000,
            path: '/'
        });

        return response.json({
            message: 'Login realizado com sucesso.',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                profile_image: user.profile_image
            }
        });
    } catch (error) {
        console.error('Erro no login:', error);

        return response.status(500).json({
            error: 'Erro interno do servidor.'
        });
    }
}
