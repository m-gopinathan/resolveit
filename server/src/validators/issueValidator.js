import { z } from 'zod';
import {
  ISSUE_PRIORITIES,
  ISSUE_PRIORITY_VALUES,
  ISSUE_STATUSES,
  ISSUE_STATUS_VALUES,
  ISSUE_TYPES,
  ISSUE_TYPE_VALUES,
} from '../constants/issues.js';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const optionalObjectIdOrNull = z
  .union([z.string().regex(objectIdRegex, 'Invalid user ID'), z.literal(''), z.null()])
  .optional()
  .transform((val) => (val === '' || val === undefined ? val : val));

const optionalDateOrNull = z
  .union([z.string().datetime({ offset: true }), z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal(''), z.null()])
  .optional();

export const createIssueSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title cannot exceed 200 characters'),
  description: z
    .string()
    .trim()
    .max(5000, 'Description cannot exceed 5000 characters')
    .optional()
    .default(''),
  project: z
    .string({ required_error: 'Project is required' })
    .regex(objectIdRegex, 'Invalid project ID'),
  assignee: optionalObjectIdOrNull,
  status: z.enum(ISSUE_STATUS_VALUES).optional().default(ISSUE_STATUSES.OPEN),
  priority: z.enum(ISSUE_PRIORITY_VALUES).optional().default(ISSUE_PRIORITIES.MEDIUM),
  type: z.enum(ISSUE_TYPE_VALUES).optional().default(ISSUE_TYPES.BUG),
  dueDate: optionalDateOrNull,
});

export const updateIssueSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, 'Title must be at least 3 characters')
      .max(200, 'Title cannot exceed 200 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .max(5000, 'Description cannot exceed 5000 characters')
      .optional(),
    assignee: optionalObjectIdOrNull,
    status: z.enum(ISSUE_STATUS_VALUES).optional(),
    priority: z.enum(ISSUE_PRIORITY_VALUES).optional(),
    type: z.enum(ISSUE_TYPE_VALUES).optional(),
    dueDate: optionalDateOrNull,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });
