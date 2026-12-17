import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  ErrorMessage,
  LoadingSpinner,
  Select,
} from '../../components/common';
import {
  IssuePriorityBadge,
  IssueStatusBadge,
  IssueTypeBadge,
} from '../../components/issues/IssueBadges';
import { IssueComments } from '../../components/issues/IssueComments';
import { IssueActivityTimeline } from '../../components/issues/IssueActivityTimeline';
import { IssueFormModal } from '../../components/issues/IssueFormModal';
import { ISSUE_PRIORITY_OPTIONS, ISSUE_STATUS_OPTIONS } from '../../constants/issues';
import { useAuth } from '../../hooks/useAuth';
import { issueService } from '../../services/issueService';
import { projectService } from '../../services/projectService';

export function IssueDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [issue, setIssue] = useState(null);
  const [projectDetails, setProjectDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingField, setUpdatingField] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activityRefreshKey, setActivityRefreshKey] = useState(0);

  const fetchIssue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await issueService.getIssue(id);
      setIssue(data);
      if (data.project?.id) {
        const proj = await projectService.getProject(data.project.id);
        setProjectDetails(proj);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load issue.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchIssue();
  }, [fetchIssue]);

  const canDelete = useMemo(() => {
    if (!issue || !user) return false;
    return (
      user.role === 'admin' ||
      issue.reporter?.id === user.id ||
      issue.project?.owner === user.id
    );
  }, [issue, user]);

  const assigneeOptions = useMemo(() => {
    const members = projectDetails?.members || [];
    return members.map((m) => ({
      value: m.id,
      label: `${m.name} (${m.role})`,
    }));
  }, [projectDetails]);

  const handleQuickUpdate = async (field, value) => {
    setUpdatingField(true);
    setError('');
    try {
      const updated = await issueService.updateIssue(id, { [field]: value || null });
      setIssue(updated);
      setActivityRefreshKey((k) => k + 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update issue.');
    } finally {
      setUpdatingField(false);
    }
  };

  const handleEditSubmit = async (payload) => {
    const updated = await issueService.updateIssue(id, payload);
    setIssue(updated);
    setActivityRefreshKey((k) => k + 1);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await issueService.deleteIssue(id);
      navigate('/issues', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete issue.');
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading issue..." />;
  }

  if (error && !issue) {
    return (
      <div className="space-y-4">
        <Link to="/issues" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" />
          Back to Issues
        </Link>
        <ErrorMessage message={error} onRetry={fetchIssue} />
      </div>
    );
  }

  if (!issue) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link to="/issues" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" />
          Back to Issues
        </Link>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
          {canDelete && (
            <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          )}
        </div>
      </div>

      <ErrorMessage message={error} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <IssueTypeBadge type={issue.type} />
                <IssuePriorityBadge priority={issue.priority} />
                <IssueStatusBadge status={issue.status} />
              </div>
              <CardTitle className="mt-3 text-xl">{issue.title}</CardTitle>
              <CardDescription>
                Project:{' '}
                <Link
                  to={`/projects/${issue.project?.id}`}
                  className="font-medium text-indigo-600 hover:underline"
                >
                  {issue.project?.name}
                </Link>{' '}
                • Reported by {issue.reporter?.name}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Description
              </h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                {issue.description || 'No description provided.'}
              </p>
            </CardContent>
          </Card>

          <IssueComments
            issueId={issue.id}
            projectOwnerId={issue.project?.owner}
            onCommentAdded={() => setActivityRefreshKey((k) => k + 1)}
          />

          <IssueActivityTimeline issueId={issue.id} refreshKey={activityRefreshKey} />
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Issue Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              label="Status"
              options={ISSUE_STATUS_OPTIONS}
              value={issue.status}
              disabled={updatingField}
              onChange={(e) => handleQuickUpdate('status', e.target.value)}
            />

            <Select
              label="Priority"
              options={ISSUE_PRIORITY_OPTIONS}
              value={issue.priority}
              disabled={updatingField}
              onChange={(e) => handleQuickUpdate('priority', e.target.value)}
            />

            <Select
              label="Assignee"
              placeholder="Unassigned"
              options={assigneeOptions}
              value={issue.assignee?.id || ''}
              disabled={updatingField}
              onChange={(e) => handleQuickUpdate('assignee', e.target.value)}
            />

            <div className="border-t border-slate-200 pt-3 text-xs text-slate-500 space-y-1">
              <p>
                <span className="font-medium text-slate-700">Due date:</span>{' '}
                {issue.dueDate ? new Date(issue.dueDate).toLocaleDateString() : 'None'}
              </p>
              <p>
                <span className="font-medium text-slate-700">Created:</span>{' '}
                {new Date(issue.createdAt).toLocaleString()}
              </p>
              <p>
                <span className="font-medium text-slate-700">Updated:</span>{' '}
                {new Date(issue.updatedAt).toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <IssueFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
        lockedProject={projectDetails}
        initialValues={issue}
        title="Edit Issue"
        submitLabel="Save Changes"
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Issue"
        message={`Are you sure you want to delete "${issue.title}"? This action cannot be undone.`}
        confirmLabel="Delete Issue"
        loading={deleting}
      />
    </div>
  );
}
