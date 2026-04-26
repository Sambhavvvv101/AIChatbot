import { Router } from 'express';
import { analyzeChat, clearSessionHistory, getMoodHistory, getSessions, testGemini } from '../controllers/chatController.js';

const router = Router();

router.get('/history', getMoodHistory);
router.get('/sessions', getSessions);
router.get('/test-gemini', testGemini);
router.post('/analyze', analyzeChat);
router.delete('/history', clearSessionHistory);

export default router;
