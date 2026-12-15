import 'dotenv/config';
import express from 'express';
import chalk from 'chalk';
import cookieParser from 'cookie-parser';

import router from './routes/router.js';
import app from './bootstrap/app.js';
import MetricsController from './app/Monitoring/MetricsController.js';
import { metricsMiddleware } from './app/Monitoring/Metrics.js';

/** Inicializador */
app();

/** Servidor HTTP */
const web = express();

web.use(express.json());
web.use(cookieParser());
web.use(metricsMiddleware);
web.get('/metrics', MetricsController);

/** Registrar as rotas da aplicacao */
web.use(router);

const port = Number(process.env.NODE_WEB_PORT || 3000);

web.listen(port, () => {
    console.log(chalk.green(`Servidor node web rodando na porta ${port}`));
});
