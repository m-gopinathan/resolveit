import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Plus, Search, Users } from 'lucide-react';
import {
  Badge,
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
import { ProjectFormModal } from '../../components/projects/ProjectFormModal';
import { projectService } from '../../services/projectService';

export function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const fetchProjects = useCallback(async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await projectService.listProjects(query);
      setProjects(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProjects(search);
  };

  const handleCreateProject = async (payload) => {
    const created = await projectService.createProject(payload);
    setProjects((prev) => [created, ...prev]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Projects</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage software projects, ownership, and team membership.
          </p>
        </div>

        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      <form onSubmit={handleSearchSubmit} className="flex gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="block w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      <ErrorMessage message={error} onRetry={() => fetchProjects(search)} />

      {loading ? (
        <LoadingSpinner label="Loading projects..." />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={search ? 'No matching projects' : 'No projects yet'}
          description={
            search
              ? 'Try adjusting your search query.'
              : 'Create your first project to start organizing team issues.'
          }
          action={
            !search && (
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" />
                Create Project
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link key={project.id} to={`/projects/${project.id}`} className="block group">
              <Card className="h-full transition-colors group-hover:border-indigo-300">
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <div className="min-w-0">
                    <CardTitle className="truncate group-hover:text-indigo-600">
                      {project.name}
                    </CardTitle>
                    <CardDescription className="truncate">
                      Owner: {project.owner?.name || 'Unknown'}
                    </CardDescription>
                  </div>
                  <Badge variant="default" className="shrink-0">
                    <Users className="mr-1 h-3 w-3" />
                    {project.members?.length || 0}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <p className="line-clamp-2 text-sm text-slate-600">
                    {project.description || 'No description provided.'}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <ProjectFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateProject}
      />
    </div>
  );
}
