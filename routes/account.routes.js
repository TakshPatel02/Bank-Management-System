import express from 'express';
import { isAuthenticated } from '../middlewares/auth.middleware.js';
import { createAccount } from '../controllers/account.controller.js';

const router = express.Router();

router.use(isAuthenticated); // Apply authentication middleware to all routes in this router

router.post('/create', createAccount);

export default router;