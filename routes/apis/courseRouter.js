import { cacheList, invalidateCache } from '../../app/Http/Middlewares/CacheMiddleware.js';
import { Router } from 'express';

import ListCourseController from '../../app/Controllers/CourseApi/ListCourseController.js';
import GetCourseController from '../../app/Controllers/CourseApi/GetCourseController.js';
import CreateCourseController from '../../app/Controllers/CourseApi/CreateCourseController.js';
import UpdateCourseController from '../../app/Controllers/CourseApi/UpdateCourseController.js';
import DeleteCourseController from '../../app/Controllers/CourseApi/DeleteCourseController.js';

import EnrollCourseController from '../../app/Controllers/EnrollmentApi/EnrollCourseController.js';
import ListEnrollmentController from '../../app/Controllers/EnrollmentApi/ListEnrollmentController.js';
import CancelEnrollmentController from '../../app/Controllers/EnrollmentApi/CancelEnrollmentController.js';

import AuthMiddleware from '../../app/Http/Middlewares/AuthMiddleware.js';

const router = Router();

router.use(AuthMiddleware);
router.use(invalidateCache);

// Matriculas do usuario autenticado
router.get('/my/enrollments', ListEnrollmentController);
router.post('/:id/enroll', EnrollCourseController);
router.delete('/:id/enroll', CancelEnrollmentController);

// CRUD de cursos
router.get('/', cacheList(60), ListCourseController);
router.get('/:id', GetCourseController);
router.post('/', CreateCourseController);
router.put('/:id', UpdateCourseController);
router.delete('/:id', DeleteCourseController);

export default router;
