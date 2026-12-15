import { cacheList, invalidateCache } from '../../app/Http/Middlewares/CacheMiddleware.js';
import { Router } from 'express';

import ListUserController from '../../app/Controllers/UserApi/ListUserController.js';
import GetUserController from '../../app/Controllers/UserApi/GetUserController.js';
import CreateUserController from '../../app/Controllers/UserApi/CreateUserController.js';
import UpdateUserController from '../../app/Controllers/UserApi/UpdateUserController.js';
import DeleteUserController from '../../app/Controllers/UserApi/DeleteUserController.js';

import LoginController from '../../app/Controllers/Auth/LoginController.js';
import LogoutController from '../../app/Controllers/Auth/LogoutController.js';
import MeController from '../../app/Controllers/Auth/MeController.js';

import UploadProfileImageController from '../../app/Controllers/ProfileApi/UploadProfileImageController.js';
import GetProfileImageController from '../../app/Controllers/ProfileApi/GetProfileImageController.js';

import AuthMiddleware from '../../app/Http/Middlewares/AuthMiddleware.js';
import OwnUserMiddleware from '../../app/Http/Middlewares/OwnUserMiddleware.js';
import UploadProfileImageMiddleware from '../../app/Http/Middlewares/UploadProfileImageMiddleware.js';

const router = Router();
router.use(invalidateCache);

// Autenticacao
router.post('/login', LoginController);
router.post('/logout', AuthMiddleware, LogoutController);
router.get('/me', AuthMiddleware, MeController);

// Foto do usuario autenticado
router.post('/me/photo', AuthMiddleware, UploadProfileImageMiddleware, UploadProfileImageController);
router.get('/me/photo', AuthMiddleware, GetProfileImageController);

// Cadastro
router.post('/', CreateUserController);

// Rotas protegidas
router.get('/', AuthMiddleware, cacheList(60), ListUserController);
router.get('/:id', AuthMiddleware, OwnUserMiddleware, GetUserController);
router.put('/:id', AuthMiddleware, OwnUserMiddleware, UpdateUserController);
router.delete('/:id', AuthMiddleware, OwnUserMiddleware, DeleteUserController);

export default router;
