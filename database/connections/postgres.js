import pg from 'pg';

const { Pool } = pg;

let connection = null;

const connect = () => {
    if (!connection) {
        const requiredVariables = [
            'POSTGRES_HOST',
            'POSTGRES_DB',
            'POSTGRES_USER',
            'POSTGRES_PASSWORD'
        ];

        const missingVariables = requiredVariables.filter(
            (variable) => !process.env[variable]
        );

        if (missingVariables.length > 0) {
            throw new Error(
                `Variáveis PostgreSQL ausentes: ${missingVariables.join(', ')}`
            );
        }

        connection = new Pool({
            host: process.env.POSTGRES_HOST,
            database: process.env.POSTGRES_DB,
            port: Number(process.env.POSTGRES_PORT || 5432),
            user: process.env.POSTGRES_USER,
            password: process.env.POSTGRES_PASSWORD,
            connectionTimeoutMillis: 5000
        });
    }

    return connection;
};

export default {
    query: (sql, params = []) => connect().query(sql, params),

    close: async () => {
        if (connection) {
            await connection.end();
            connection = null;
        }
    }
};
