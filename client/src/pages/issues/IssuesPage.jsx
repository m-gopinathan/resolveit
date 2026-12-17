import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListTodo, Plus, Search } from 'lucide-react';
import {
  Button,
  EmptyState,
  ErrorMessage,
  LoadingSpinner,
  Pagination,
  Select,
  Table,
} from '../../components/common';
import {
  IssuePriorityBadge,
  IssueStatusBadge,
  IssueTypeBadge,
} from '../../components/issues/IssueBadges';
import { IssueFormModal } from '../../components/issues/IssueFormModal';
import {
  ISSUE_PRIORITY_OPTIONS,
  ISSUE_STATUS_OPTIONS,
  ISSUE_TYPE_OPTIONS,
} from '../../constants/issues';
import { issueService } from '../../services/issueService';
import { projectService } from '../../services/projectService';

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'updatedAt:desc', label: 'Recently updated' },
  { value: 'dueDate:asc', label: 'Due date (earliest)' },
  { value: 'title:asc', label: 'Title (A-Z)' },
];

export function IssuesPage() {
  const navigate = useNavigate();

  const [issues, setIssues] = useState([]);
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  const [filters, setFilters] = useState({
    search: '',
    project: '',
    status: '',
    priority: '',
    type: '',
    sort: 'createdAt:desc',
    page: 1,
  });
  const [searchInput, setSearchInput] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    projectService
      .listProjects()
      .then(setProjects)
      .catch(() => {
        // Non-blocking; projects list is used for filter & creation modal.
      });
  }, []);

  const fetchIssues = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sortBy, sortOrder] = filters.sort.split(':');
      const result = await issueService.listIssues({
        search: filters.search,
        project: filters.project,
        status: filters.status,
        priority: filters.priority,
        type: filters.type,
        sortBy,
        sortOrder,
        page: filters.page,
        limit: 10,
      });
      setIssues(result.issues);
      setPagination(result.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load issues.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  const handleFilterChange = (key) => (e) => {
    setFilters((prev) => ({
      ...prev,
      [key]: e.target.value,
      page: 1,
    }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setFilters((prev) => ({ ...prev, search: searchInput.trim(), page: 1 }));
  };

  const handleCreateIssue = async (payload) => {
    await issueService.createIssue(payload);
    fetchIssues();
  };

  const columns = [
    {
      key: 'title',
      header: 'Issue',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.title}</p>
          <p className="text-xs text-slate-500">{row.project?.name}</p>
        </div>
      ),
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
      render: (row) => (
        <span className="text-sm text-slate-700">{row.assignee?.name || 'Unassigned'}</span>
      ),
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (row) => (
        <span className="text-xs text-slate-500">
          {row.dueDate ? new Date(row.dueDate).toLocaleDateString() : '—'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Issues</h2>
          <p className="mt-1 text-sm text-slate-500">
            Search, filter, assign, and track issues across your projects.
          </p>
        </div>

        <Button onClick={() => setCreateOpen(true)} disabled={projects.length === 0}>
          <Plus className="h-4 w-4" />
          New Issue
        </Button>
      </div>

      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 sm:col-span-2 lg:col-span-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title or description..."
              className="block w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <Button type="submit" variant="secondary">
            Go
          </Button>
        </form>

        <Select
          aria-label="Filter by project"
          placeholder="All projects"
          options={projects.map((p) => ({ value: p.id, label: p.name }))}
          value={filters.project}
          onChange={handleFilterChange('project')}
        />

        <Select
          aria-label="Filter by status"
          placeholder="All statuses"
          options={ISSUE_STATUS_OPTIONS}
          value={filters.status}
          onChange={handleFilterChange('status')}
        />

        <Select
          aria-label="Filter by priority"
          placeholder="All priorities"
          options={ISSUE_PRIORITY_OPTIONS}
          value={filters.priority}
          onChange={handleFilterChange('priority')}
        />

        <div className="flex gap-2">
          <Select
            aria-label="Filter by type"
            placeholder="All types"
            options={ISSUE_TYPE_OPTIONS}
            value={filters.type}
            onChange={handleFilterChange('type')}
          />
          <Select
            aria-label="Sort issues"
            options={SORT_OPTIONS}
            value={filters.sort}
            onChange={handleFilterChange('sort')}
          />
        </div>
      </div>

      <ErrorMessage message={error} onRetry={fetchIssues} />

      {loading ? (
        <LoadingSpinner label="Loading issues..." />
      ) : issues.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="No issues found"
          description={
            projects.length === 0
              ? 'Create a project first before reporting issues.'
              : 'No issues match your current filters, or none have been created yet.'
          }
          action={
            projects.length > 0 && (
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" />
                Report Issue
              </Button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <Table
            columns={columns}
            data={issues}
            onRowClick={(row) => navigate(`/issues/${row.id}`)}
          />
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
          />
        </div>
      )}

      <IssueFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateIssue}
        projects={projects}
      />
    </div>
  );
}
