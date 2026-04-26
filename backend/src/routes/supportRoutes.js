import { Router } from 'express';
import { getInsights, getResources } from '../controllers/supportController.js';

const router = Router();

router.get('/resources', getResources);
router.get('/insights', getInsights);

export default router;
