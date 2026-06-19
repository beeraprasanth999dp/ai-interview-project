import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { addCandidate, listCandidates, grantAccess, getReport } from '../controllers/candidates.controller';

const router = Router();

router.use(requireAuth);

router.get('/', listCandidates);
router.post('/', addCandidate);
router.post('/:id/grant-access', grantAccess);
router.get('/:id/report', getReport);

export default router;
