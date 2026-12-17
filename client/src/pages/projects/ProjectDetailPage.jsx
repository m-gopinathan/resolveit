import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ListTodo, Pencil, Plus, Trash2, UserPlus, X } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  EmptyState,
  ErrorMessage,
  LoadingSpinner,
  Select,
  Table,
} from '../../components/common';
import {
  IssuePriorityBadge,
  IssueStatusBadge,
  IssueTypeBadge,
} from '../../components/issues/IssueBadges';
import { IssueFormModal } from '../../components/issues/IssueFormModal';
import { ProjectFormModal } from '../../components/projects/ProjectFormModal';
import { useAuth } from '../../hooks/useAuth';
import { issueService } from '../../services/issueService';
import { projectService } from '../../services/projectService';
import { userService } from '../../services/userService';

export function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [memberError, setMemberError] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [removingMember, setRemovingMember] = useState(false);

  const [issues, setIssues] = useState([]);
  const [issuesLoading, setIssuesLoading] = useState(true);
  const [createIssueOpen, setCreateIssueOpen] = useState(false);

  const fetchProjectIssues = useCallback(async () => {
    setIssuesLoading(true);
    try {
      const result = await issueService.listIssues({ project: id, limit: 20 });
      setIssues(result.issues);
    } catch {
      // Errors on project fetch are handled separately.
    } finally {
      setIssuesLoading(false);
    }
  }, [id]);

  const fetchProject = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await projectService.getProject(id);
      setProject(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load project.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProject();
    fetchProjectIssues();
  }, [fetchProject, fetchProjectIssues]);

  const canManage = useMemo(() => {
    if (!project || !user) return false;
    return user.role === 'admin' || project.owner?.id === user.id;
  }, [project, user]);

  useEffect(() => {
    if (!canManage) return;
    userService
      .listUsers()
      .then(setAllUsers)
      .catch(() => {
        // Non-blocking; user directory is only needed for the add-member dropdown.
      });
  }, [canManage]);

  const availableUsers = useMemo(() => {
    if (!project) return [];
    const memberIds = new Set((project.members || []).map((m) => m.id));
    return allUsers
      .filter((u) => !memberIds.has(u.id))
      .map((u) => ({ value: u.id, label: `${u.name} (${u.email})` }));
  }, [allUsers, project]);

  const handleUpdateProject = async (payload) => {
    const updated = await projectService.updateProject(id, payload);
    setProject(updated);
  };

  const handleDeleteProject = async () => {
    setDeleting(true);
    try {
      await projectService.deleteProject(id);
      navigate('/projects', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete project.');
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedUserId) return;
    setMemberError('');
    setAddingMember(true);

    try {
      const updated = await projectService.addMember(id, { userId: selectedUserId });
      setProject(updated);
      setSelectedUserId('');
    } catch (err) {
      setMemberError(err.response?.data?.message || 'Unable to add member.');
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!memberToRemove) return;
    setRemovingMember(true);
    setMemberError('');

    try {
      const updated = await projectService.removeMember(id, memberToRemove.id);
      setProject(updated);
      setMemberToRemove(null);
    } catch (err) {
      setMemberError(err.response?.data?.message || 'Unable to remove member.');
    } finally {
      setRemovingMember(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading project..." />;
  }

  if (error || !project) {
    return (
      <div className="space-y-4">
        <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
        <ErrorMessage message={error || 'Project not found.'} onRetry={fetchProject} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">{project.name}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {project.description || 'No description provided.'}
          </p>
        </div>

        {canManage && (
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Team Members ({project.members?.length || 0})</CardTitle>
            <CardDescription>Users with access to this project</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ErrorMessage title="" message={memberError} />

            {canManage && (
              <form onSubmit={handleAddMember} className="flex gap-2">
                <div className="flex-1">
                  <Select
                    aria-label="Select user to add"
                    placeholder={availableUsers.length ? 'Select user...' : 'No users available'}
                    options={availableUsers}
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    disabled={availableUsers.length === 0 || addingMember}
                  />
                </div>
                <Button
                  type="submit"
                  size="md"
                  loading={addingMember}
                  disabled={!selectedUserId}
                >
                  <UserPlus className="h-4 w-4" />
                  Add
                </Button>
              </form>
            )}

            <ul className="divide-y divide-slate-200">
              {project.members?.map((member) => {
                const isOwner = member.id === project.owner?.id;
                return (
                  <li key={member.id} className="flex items-center justify-between py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{member.name}</p>
                      <p className="truncate text-xs text-slate-500">{member.email}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isOwner ? (
                        <Badge variant="primary">Owner</Badge>
                      ) : (
                        <>
                          <Badge variant="default" className="capitalize">
                            {member.role}
                          </Badge>
                          {canManage && (
                            <button
                              type="button"
                              onClick={() => setMemberToRemove(member)}
                              aria-label={`Remove ${member.name}`}
                              className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Project Issues ({issues.length})
            </h3>
            <Button size="sm" onClick={() => setCreateIssueOpen(true)}>
              <Plus className="h-4 w-4" />
              New Issue
            </Button>
          </div>

          {issuesLoading ? (
            <LoadingSpinner label="Loading project issues..." />
          ) : issues.length === 0 ? (
            <EmptyState
              icon={ListTodo}
              title="No issues in this project yet"
              description="Report a bug, feature request, or task for this project."
              action={
                <Button size="sm" onClick={() => setCreateIssueOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Create Issue
                </Button>
              }
            />
          ) : (
            <Table
              data={issues}
              onRowClick={(row) => navigate(`/issues/${row.id}`)}
              columns={[
                {
                  key: 'title',
                  header: 'Title',
                  render: (row) => <span className="font-medium text-slate-900">{row.title}</span>,
                },
                {
                  key: 'type',
                  header: 'Type',
                  render: (row) => <IssueTypeBadge type={row.type} />,
                },
                {
                  key: 'priority',
                  header: 'Priority',
                  render: (row) => <IssuePriorityBadge priority={row.priority} />,
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (row) => <IssueStatusBadge status={row.status} />,
                },
                {
                  key: 'assignee',
                  header: 'Assignee',
                  render: (row) => row.assignee?.name || 'Unassigned',
                },
              ]}
            />
          )}
        </div>
      </div>

      <IssueFormModal
        isOpen={createIssueOpen}
        onClose={() => setCreateIssueOpen(false)}
        onSubmit={async (payload) => {
          await issueService.createIssue(payload);
          fetchProjectIssues();
        }}
        lockedProject={project}
      />

      <ProjectFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleUpdateProject}
        initialValues={project}
        title="Edit Project"
        submitLabel="Save Changes"
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteProject}
        title="Delete Project"
        message={`Are you sure you want to delete "${project.name}"? This action cannot be undone.`}
        confirmLabel="Delete Project"
        loading={deleting}
      />

      <ConfirmDialog
        isOpen={Boolean(memberToRemove)}
        onClose={() => setMemberToRemove(null)}
        onConfirm={handleRemoveMember}
        title="Remove Member"
        message={`Remove ${memberToRemove?.name} from "${project.name}"?`}
        confirmLabel="Remove"
        loading={removingMember}
      />
    </div>
  );
}
