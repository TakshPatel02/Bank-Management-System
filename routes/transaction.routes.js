import express from 'express';
import { createTransaction, initiateFundTransfer } from '../controllers/transaction.controller.js';
import { isAuthenticated, isSystemUser } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post("/create", isAuthenticated, createTransaction);

router.post("/initiate-fund-transfer", isSystemUser, initiateFundTransfer);

export default router;