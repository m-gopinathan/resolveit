import { Router } from 'express';
import { create, getById, list, remove, update } from '../controllers/issueController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireBody, validate } from '../middleware/validate.js';
import { createIssueSchema, updateIssueSchema } from '../validators/issueValidator.js';
import commentRoutes from './commentRoutes.js';

const router = Router();

router.use(authenticate);

router.use('/:issueId/comments', commentRoutes);

router.post('/', requireBody, validate(createIssueSchema), create);
router.get('/', list);
router.get('/:id', getById);
router.patch('/:id', requireBody, validate(updateIssueSchema), update);
router.delete('/:id', remove);

export default router;
