import 'dotenv/config';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcrypt';
import postgres from './database/connections/postgres.js';
import CourseService from './app/Services/CourseService.js';
import JobDispatcher from './app/Services/JobDispatcher.js';

const migrate = async () => {
    const directories = [
        'docker/postgres/init',
        'database/migrations'
    ];

    for (const directory of directories) {
        const fullPath = path.resolve(directory);
        let files = [];

        try {
            files = (await readdir(fullPath))
                .filter(file => file.endsWith('.sql'))
                .sort();
        } catch {
            continue;
        }

        for (const file of files) {
            const sql = await readFile(path.join(fullPath, file), 'utf8');
            await postgres.query(sql);
            console.log(`Migration executada: ${file}`);
        }
    }
};

const seed = async () => {
    const password = process.env.SEED_USER_PASSWORD;

    if (!password || password.length < 8) {
        throw new Error('Configure SEED_USER_PASSWORD com pelo menos 8 caracteres.');
    }

    const email = process.env.SEED_USER_EMAIL || 'demo@unifaat.local';
    const hash = await bcrypt.hash(password, 12);

    const user = await postgres.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ('Usuario demonstracao', $1, $2)
         ON CONFLICT (email) DO NOTHING
         RETURNING id`,
        [email, hash]
    );

    const course = await postgres.query(
        `INSERT INTO courses (name, description)
         SELECT 'Curso demonstracao', 'Curso criado pelo comando seed'
         WHERE NOT EXISTS (
             SELECT 1 FROM courses WHERE name = 'Curso demonstracao'
         )
         RETURNING id`
    );

    console.log('Seed concluído.', {
        userCreated: user.rowCount > 0,
        courseCreated: course.rowCount > 0
    });
};

const reindex = async () => {
    const result = await postgres.query(
        'SELECT id, name, description FROM courses ORDER BY id'
    );

    for (const course of result.rows) {
        await JobDispatcher.dispatchCourseSync(course);
    }

    console.log(`${result.rows.length} cursos enviados para reindexação.`);
};

const commands = { migrate, seed, reindex };
const command = process.argv[2]?.replace(/^--command=/, '');

if (!commands[command]) {
    console.error('Comandos disponíveis: migrate, seed, reindex');
    process.exitCode = 1;
} else {
    try {
        await commands[command]();
    } catch (error) {
        console.error(`Erro no comando ${command}:`, error.message);
        process.exitCode = 1;
    } finally {
        await postgres.close?.();
    }
}