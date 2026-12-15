export default function OwnUserMiddleware(request, response, next) {
    const requestedId = Number(request.params.id);

    if (!Number.isInteger(requestedId) || requestedId !== request.user.id) {
        return response.status(403).json({
            error: 'Voce nao tem permissao para acessar esta conta.'
        });
    }

    return next();
}
