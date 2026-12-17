import { ListTodo } from 'lucide-react';
import { EmptyState } from '../../components/common';

export function IssuesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Issues</h2>
        <p className="mt-1 text-sm text-slate-500">
          Track bugs, feature requests, improvements, and tasks across projects.
        </p>
      </div>

      <EmptyState
        icon={ListTodo}
        title="Issues module coming in Phase 4"
        description="You will be able to create, assign, filter, sort, and track issues through their lifecycle here."
      />
    </div>
  );
}
