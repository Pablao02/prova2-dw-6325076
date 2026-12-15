import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import postgres from '../../../database/connections/postgres.js';

const uploadDirectory = path.join(process.cwd(), 'storage', 'uploads');

function detectImageType(buffer) {
    if (
        buffer.length >= 3 &&
        buffer[0] === 0xFF &&
        buffer[1] === 0xD8 &&
        buffer[2] === 0xFF
    ) {
        return 'jpg';
    }

    if (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))
    ) {
        return 'png';
    }

    if (
        buffer.length >= 12 &&
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP'
    ) {
        return 'webp';
    }

    return null;
}

export default async function UploadProfileImageController(request, response) {
    let savedFile = null;

    try {
        if (!request.file) {
            return response.status(400).json({ error: 'Envie uma imagem no campo image.' });
        }

        const extension = detectImageType(request.file.buffer);

        if (!extension) {
            return response.status(400).json({ error: 'O conteudo do arquivo nao e uma imagem JPEG, PNG ou WebP valida.' });
        }

        await mkdir(uploadDirectory, { recursive: true });

        const filename = `${randomUUID()}.${extension}`;
        savedFile = path.join(uploadDirectory, filename);

        await writeFile(savedFile, request.file.buffer, { flag: 'wx' });

        const result = await postgres.query(
            `UPDATE users
             SET profile_image = $1, updated_at = NOW()
             WHERE id = $2
             RETURNING id, name, email, profile_image, updated_at`,
            [filename, request.user.id]
        );

        if (result.rows.length === 0) {
            await unlink(savedFile);
            return response.status(404).json({ error: 'Usuario nao encontrado.' });
        }

        return response.status(200).json({
            message: 'Imagem de perfil atualizada com sucesso.',
            user: result.rows[0],
            photoUrl: '/users/me/photo'
        });
    } catch (error) {
        if (savedFile) {
            await unlink(savedFile).catch(() => {});
        }

        console.error('Erro ao enviar imagem de perfil:', error);
        return response.status(500).json({ error: 'Erro interno do servidor.' });
    }
}
