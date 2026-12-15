export default function LogoutController(request, response) {
    const isProduction = process.env.NODE_ENV === 'production';

    response.clearCookie('auth_token', {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        path: '/'
    });

    return response.json({
        message: 'Logout realizado com sucesso.'
    });
}
