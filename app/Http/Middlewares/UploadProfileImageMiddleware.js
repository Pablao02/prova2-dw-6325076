import multer from 'multer';

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },
    fileFilter: (request, file, callback) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

        if (!allowedTypes.includes(file.mimetype)) {
            return callback(new Error('Formato invalido. Envie JPEG, PNG ou WebP.'));
        }

        return callback(null, true);
    }
});

export default function UploadProfileImageMiddleware(request, response, next) {
    upload.single('image')(request, response, (error) => {
        if (error instanceof multer.MulterError) {
            const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;

            return response.status(status).json({
                error: error.code === 'LIMIT_FILE_SIZE'
                    ? 'A imagem deve ter no maximo 5 MB.'
                    : 'Erro ao receber a imagem.'
            });
        }

        if (error) {
            return response.status(400).json({ error: error.message });
        }

        return next();
    });
}
