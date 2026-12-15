import express, { Router } from 'express';
import path from 'path';
import CONSTANTS from '../bootstrap/config.js';
import ListFilesController from '../app/Controllers/ListFilesController.js';
import GetFileController from '../app/Controllers/GetFileController.js';
import Return404Controller from '../app/Controllers/Return404Controller.js';
import userRouter from './apis/userRouter.js';
import addressRouter from './apis/addressRouter.js';
import courseRouter from './apis/courseRouter.js';
import EnvironmentController from '../app/Controllers/EnvironmentController.js';

const router = Router();

router.get('/arquivo', GetFileController);
router.get('/', ListFilesController);
router.use(express.static(path.join(CONSTANTS.DIR, 'public')));
router.use('/users', userRouter);
router.use('/addresses', addressRouter);
router.use('/courses', courseRouter);
router.get('/ambiente', EnvironmentController);
router.use(Return404Controller);

export default router;
