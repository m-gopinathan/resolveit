import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FolderKanban,
  ListTodo,
} from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorMessage,
  LoadingSpinner,
} from '../../components/common';
import { IssueCharts } from '../../components/dashboard/IssueCharts';
import { StatCard } from '../../components/dashboard/StatCard';
import { IssuePriorityBadge, IssueStatusBadge } from '../../components/issues/IssueBadges';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await dashboardService.getDashboard();
      setData(result);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchDashboard} />;
  }

  const summary = data?.summary || {
    totalProjects: 0,
    totalIssues: 0,
    openIssues: 0,
    inProgressIssues: 0,
    resolvedIssues: 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Welcome back, {user?.name}</h2>
          <p className="mt-1 text-sm text-slate-500">
            Real-time overview across your projects and issues.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/projects">
            <Button variant="secondary" size="sm">
              <FolderKanban className="h-4 w-4" />
              Projects
            </Button>
          </Link>
          <Link to="/issues">
            <Button size="sm">
              <ListTodo className="h-4 w-4" />
              Issues
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total Projects" value={summary.totalProjects} icon={FolderKanban} accent="indigo" />
        <StatCard title="Total Issues" value={summary.totalIssues} icon={ListTodo} accent="slate" />
        <StatCard title="Open Issues" value={summary.openIssues} icon={AlertCircle} accent="sky" />
        <StatCard title="In Progress" value={summary.inProgressIssues} icon={Clock} accent="amber" />
        <StatCard title="Resolved" value={summary.resolvedIssues} icon={CheckCircle2} accent="emerald" />
      </div>

      <IssueCharts
        statusDistribution={data?.statusDistribution || []}
        priorityDistribution={data?.priorityDistribution || []}
        totalIssues={summary.totalIssues}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Project Summaries</CardTitle>
              <CardDescription>Issue breakdown across active projects</CardDescription>
            </div>
            <Link to="/projects" className="text-xs font-medium text-indigo-600 hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {!data?.projectSummaries?.length ? (
              <EmptyState
                icon={FolderKanban}
                title="No projects yet"
                description="Create a project to start tracking issues."
              />
            ) : (
              <ul className="divide-y divide-slate-200">
                {data.projectSummaries.map((proj) => (
                  <li key={proj.id} className="flex items-center justify-between py-3">
                    <div className="min-w-0">
                      <Link
                        to={`/projects/${proj.id}`}
                        className="truncate text-sm font-medium text-slate-900 hover:text-indigo-600"
                      >
                        {proj.name}
                      </Link>
                      <p className="text-xs text-slate-500">{proj.memberCount} members</p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-600 shrink-0">
                      <span>{proj.openIssues} open</span>
                      <span>{proj.resolvedIssues} resolved</span>
                      <span className="font-semibold text-slate-900">{proj.totalIssues} total</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Issue Updates</CardTitle>
              <CardDescription>Latest updated issues across your workspace</CardDescription>
            </div>
            <Link to="/issues" className="text-xs font-medium text-indigo-600 hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {!data?.recentIssues?.length ? (
              <EmptyState
                icon={ListTodo}
                title="No recent issue updates"
                description="Reported issues and status updates will appear here."
              />
            ) : (
              <ul className="divide-y divide-slate-200">
                {data.recentIssues.map((issue) => (
                  <li key={issue.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <Link
                        to={`/issues/${issue.id}`}
                        className="block truncate text-sm font-medium text-slate-900 hover:text-indigo-600"
                      >
                        {issue.title}
                      </Link>
                      <p className="truncate text-xs text-slate-500">
                        {issue.projectName} • Assignee: {issue.assigneeName}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <IssuePriorityBadge priority={issue.priority} />
                      <IssueStatusBadge status={issue.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
