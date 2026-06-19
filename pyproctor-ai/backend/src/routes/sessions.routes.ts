import { Router } from 'express';
import { startSession, getNextQuestion, submitAnswer, logProctoringEvent, completeSession } from '../controllers/sessions.controller';

const router = Router();

router.post('/:id/start', startSession);
router.get('/:id/next-question', getNextQuestion);
router.post('/:id/answer', submitAnswer);
router.post('/:id/proctoring-event', logProctoringEvent);
router.post('/:id/complete', completeSession);

export default router;
