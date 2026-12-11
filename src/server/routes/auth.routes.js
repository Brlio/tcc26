import { Router } from 'express';
import { login, me } from '../controllers/auth.controllers.js';
import { autenticar } from '../middleware/auth.middleware.js';

const router = Router();
router.post('/login', login);
router.get('/me', autenticar, me);
export default router;
