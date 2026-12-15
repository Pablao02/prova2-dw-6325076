import path from 'node:path';
import postgres from '../../../database/connections/postgres.js';

export default async function GetProfileImageController(request, response) {
    try {
        const result = await postgres.query(
            'SELECT profile_image FROM users WHERE id = $1',
            [request.user.id]
        );

        const filename = result.rows[0]?.profile_image;

        if (!filename) {
            return response.status(404).json({ error: 'Usuario ainda nao possui foto de perfil.' });
        }

        if (path.basename(filename) !== filename) {
            return response.status(400).json({ error: 'Caminho de imagem invalido.' });
        }

        const filePath = path.join(process.cwd(), 'storage', 'uploads', filename);

        return response.download(filePath, filename, (error) => {
            if (error && !response.headersSent) {
                if (error.code === 'ENOENT') {
                    return response.status(404).json({ error: 'Arquivo de imagem nao encontrado.' });
                }

                console.error('Erro ao baixar imagem de perfil:', error);
                return response.status(500).json({ error: 'Erro interno do servidor.' });
            }
        });
    } catch (error) {
        console.error('Erro ao buscar imagem de perfil:', error);
        return response.status(500).json({ error: 'Erro interno do servidor.' });
    }
}
