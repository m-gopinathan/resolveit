import { FolderKanban } from 'lucide-react';
import { EmptyState } from '../../components/common';

export function ProjectsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Projects</h2>
        <p className="mt-1 text-sm text-slate-500">
          Organize your team&apos;s software projects and members.
        </p>
      </div>

      <EmptyState
        icon={FolderKanban}
        title="Projects module coming in Phase 3"
        description="You will be able to create projects, manage team membership, and view project-specific issues here."
      />
    </div>
  );
}
