import { useCallback, useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { activityService } from '../../services/activityService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, ErrorMessage, LoadingSpinner } from '../common';

function formatActivityText(entry) {
  const actor = entry.actor?.name || 'Someone';
  const meta = entry.metadata || {};

  switch (entry.action) {
    case 'issue_created':
      return `${actor} created this issue`;
    case 'issue_status_changed':
      return `${actor} changed status from "${meta.from}" to "${meta.to}"`;
    case 'issue_priority_changed':
      return `${actor} changed priority from "${meta.from}" to "${meta.to}"`;
    case 'issue_assigned':
      return `${actor} assigned this issue to ${meta.assigneeName || 'a team member'}`;
    case 'issue_unassigned':
      return `${actor} unassigned this issue`;
    case 'issue_updated':
      return `${actor} updated issue details`;
    case 'comment_added':
      return `${actor} added a comment`;
    default:
      return `${actor} performed ${entry.action}`;
  }
}

export function IssueActivityTimeline({ issueId, refreshKey = 0 }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchActivity = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await activityService.listActivity({
        entityType: 'issue',
        entityId: issueId,
        limit: 25,
      });
      setActivities(result.activities || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load activity history.');
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => {
    fetchActivity();
  }, [fetchActivity, refreshKey]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-4 w-4 text-slate-500" />
          Activity History
        </CardTitle>
        <CardDescription>Audit trail of changes and discussions</CardDescription>
      </CardHeader>
      <CardContent>
        <ErrorMessage title="" message={error} />

        {loading ? (
          <LoadingSpinner label="Loading activity..." />
        ) : activities.length === 0 ? (
          <p className="text-sm text-slate-500">No activity recorded yet.</p>
        ) : (
          <ol className="relative space-y-4 border-l border-slate-200 pl-4">
            {activities.map((entry) => (
              <li key={entry.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-indigo-500" />
                <p className="text-sm text-slate-800">{formatActivityText(entry)}</p>
                <p className="text-xs text-slate-400">
                  {new Date(entry.createdAt).toLocaleString()}
                </p>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
