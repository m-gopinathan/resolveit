import mongoose from 'mongoose';
import {
  ISSUE_PRIORITIES,
  ISSUE_PRIORITY_VALUES,
  ISSUE_STATUSES,
  ISSUE_STATUS_VALUES,
  ISSUE_TYPES,
  ISSUE_TYPE_VALUES,
} from '../constants/issues.js';

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Issue title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
      default: '',
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project is required'],
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reporter is required'],
    },
    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: ISSUE_STATUS_VALUES,
      default: ISSUE_STATUSES.OPEN,
    },
    priority: {
      type: String,
      enum: ISSUE_PRIORITY_VALUES,
      default: ISSUE_PRIORITIES.MEDIUM,
    },
    type: {
      type: String,
      enum: ISSUE_TYPE_VALUES,
      default: ISSUE_TYPES.BUG,
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

issueSchema.index({ project: 1, status: 1 });
issueSchema.index({ assignee: 1 });
issueSchema.index({ reporter: 1 });
issueSchema.index({ priority: 1 });
issueSchema.index({ createdAt: -1 });

const Issue = mongoose.model('Issue', issueSchema);

export default Issue;
