import { Link } from 'react-router-dom';
import { FolderKanban, ListTodo, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/common';

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Welcome back, {user?.name}</h2>
          <p className="mt-1 text-sm text-slate-500">
            Overview of your ResolveIT workspace. Live analytics and project metrics will appear here in Phase 5.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/projects">
            <Button variant="secondary" size="sm">
              <FolderKanban className="h-4 w-4" />
              View Projects
            </Button>
          </Link>
          <Link to="/issues">
            <Button size="sm">
              <ListTodo className="h-4 w-4" />
              View Issues
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Projects</CardTitle>
            <CardDescription>Project management module</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-sm text-slate-600">Scheduled for Phase 3</span>
            <Badge variant="default">Upcoming</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Issues</CardTitle>
            <CardDescription>Issue tracking &amp; workflows</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="text-sm text-slate-600">Scheduled for Phase 4</span>
            <Badge variant="default">Upcoming</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Authentication</CardTitle>
            <CardDescription>Session &amp; role access</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              Active ({user?.role})
            </span>
            <Badge variant="success">Ready</Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
