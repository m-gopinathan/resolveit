import { Router } from 'express';
import {
  addMember,
  create,
  getById,
  list,
  remove,
  removeMember,
  update,
} from '../controllers/projectController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireBody, validate } from '../middleware/validate.js';
import {
  addMemberSchema,
  createProjectSchema,
  updateProjectSchema,
} from '../validators/projectValidator.js';

const router = Router();

router.use(authenticate);

router.post('/', requireBody, validate(createProjectSchema), create);
router.get('/', list);
router.get('/:id', getById);
router.patch('/:id', requireBody, validate(updateProjectSchema), update);
router.delete('/:id', remove);
router.post('/:id/members', requireBody, validate(addMemberSchema), addMember);
router.delete('/:id/members/:userId', removeMember);

export default router;
