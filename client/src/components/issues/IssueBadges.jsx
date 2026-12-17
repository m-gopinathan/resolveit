import { PRIORITY_META, STATUS_META, TYPE_META } from '../../constants/issues';
import { Badge } from '../common';

export function IssueStatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status, variant: 'default' };
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

export function IssuePriorityBadge({ priority }) {
  const meta = PRIORITY_META[priority] || { label: priority, variant: 'default' };
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

export function IssueTypeBadge({ type }) {
  const meta = TYPE_META[type] || { label: type, variant: 'default' };
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
