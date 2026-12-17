import { useEffect, useMemo, useState } from 'react';
import {
  ISSUE_PRIORITY_OPTIONS,
  ISSUE_STATUS_OPTIONS,
  ISSUE_TYPE_OPTIONS,
} from '../../constants/issues';
import { Button, ErrorMessage, Input, Modal, Select } from '../common';

const EMPTY_PROJECTS = [];

export function IssueFormModal({
  isOpen,
  onClose,
  onSubmit,
  projects = EMPTY_PROJECTS,
  lockedProject = null,
  initialValues = null,
  title = 'Create Issue',
  submitLabel = 'Create Issue',
}) {
  const isEditing = Boolean(initialValues);

  const [form, setForm] = useState({
    title: '',
    description: '',
    project: '',
    type: 'bug',
    priority: 'medium',
    status: 'open',
    assignee: '',
    dueDate: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const defaultProjectId =
      lockedProject?.id || initialValues?.project?.id || projects[0]?.id || '';

    setForm({
      title: initialValues?.title || '',
      description: initialValues?.description || '',
      project: defaultProjectId,
      type: initialValues?.type || 'bug',
      priority: initialValues?.priority || 'medium',
      status: initialValues?.status || 'open',
      assignee: initialValues?.assignee?.id || '',
      dueDate: initialValues?.dueDate ? initialValues.dueDate.slice(0, 10) : '',
    });
    setError('');
    // Reset only when modal opens or target issue/project changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialValues?.id, lockedProject?.id]);

  const activeProject = useMemo(() => {
    if (lockedProject) return lockedProject;
    return projects.find((p) => p.id === form.project) || null;
  }, [lockedProject, projects, form.project]);

  const assigneeOptions = useMemo(() => {
    const members = activeProject?.members || [];
    return members.map((m) => ({
      value: m.id,
      label: `${m.name} (${m.role})`,
    }));
  }, [activeProject]);

  const projectOptions = useMemo(
    () => projects.map((p) => ({ value: p.id, label: p.name })),
    [projects]
  );

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'project' ? { assignee: '' } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        type: form.type,
        priority: form.priority,
        status: form.status,
        assignee: form.assignee || null,
        dueDate: form.dueDate || null,
      };

      if (!isEditing) {
        payload.project = form.project;
      }

      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save issue.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorMessage title="" message={error} />

        {!isEditing && !lockedProject && (
          <Select
            label="Project"
            required
            placeholder="Select a project..."
            options={projectOptions}
            value={form.project}
            onChange={handleChange('project')}
          />
        )}

        <Input
          label="Title"
          required
          minLength={3}
          maxLength={200}
          value={form.title}
          onChange={handleChange('title')}
          placeholder="Concise summary of the bug or task"
        />

        <div>
          <label htmlFor="issue-description" className="mb-1 block text-sm font-medium text-slate-700">
            Description
          </label>
          <textarea
            id="issue-description"
            rows={4}
            maxLength={5000}
            value={form.description}
            onChange={handleChange('description')}
            placeholder="Steps to reproduce, expected behavior, or implementation notes"
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Type"
            options={ISSUE_TYPE_OPTIONS}
            value={form.type}
            onChange={handleChange('type')}
          />
          <Select
            label="Priority"
            options={ISSUE_PRIORITY_OPTIONS}
            value={form.priority}
            onChange={handleChange('priority')}
          />
          <Select
            label="Status"
            options={ISSUE_STATUS_OPTIONS}
            value={form.status}
            onChange={handleChange('status')}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Assignee"
            placeholder="Unassigned"
            options={assigneeOptions}
            value={form.assignee}
            onChange={handleChange('assignee')}
          />

          <Input
            label="Due date"
            type="date"
            value={form.dueDate}
            onChange={handleChange('dueDate')}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {submitting ? 'Saving...' : submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
