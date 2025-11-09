import express from 'express';
import { calculate } from '../controllers/calc';

const router = express.Router();

router.post('/', calculate);

export default router;