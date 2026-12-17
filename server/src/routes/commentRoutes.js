import { Router } from 'express';
import { create, list, remove } from '../controllers/commentController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireBody, validate } from '../middleware/validate.js';
import { createCommentSchema } from '../validators/commentValidator.js';

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get('/', list);
router.post('/', requireBody, validate(createCommentSchema), create);
router.delete('/:commentId', remove);

export default router;
