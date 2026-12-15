import { cacheList, invalidateCache } from '../../app/Http/Middlewares/CacheMiddleware.js';
import { Router } from 'express';

import ListAddressController from '../../app/Controllers/AddressApi/ListAddressController.js';
import GetAddressController from '../../app/Controllers/AddressApi/GetAddressController.js';
import CreateAddressController from '../../app/Controllers/AddressApi/CreateAddressController.js';
import UpdateAddressController from '../../app/Controllers/AddressApi/UpdateAddressController.js';
import DeleteAddressController from '../../app/Controllers/AddressApi/DeleteAddressController.js';

import AuthMiddleware from '../../app/Http/Middlewares/AuthMiddleware.js';

const router = Router();

router.use(AuthMiddleware);
router.use(invalidateCache);

router.get('/', cacheList(60), ListAddressController);
router.get('/:id', GetAddressController);
router.post('/', CreateAddressController);
router.put('/:id', UpdateAddressController);
router.delete('/:id', DeleteAddressController);

export default router;
