import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { PRIORITY_META, STATUS_META } from '../../constants/issues';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, EmptyState } from '../common';

const STATUS_COLORS = {
  open: '#0284c7',
  in_progress: '#d97706',
  in_review: '#9333ea',
  resolved: '#059669',
  closed: '#64748b',
};

const PRIORITY_COLORS = {
  low: '#64748b',
  medium: '#0284c7',
  high: '#d97706',
  critical: '#dc2626',
};

export function IssueCharts({ statusDistribution = [], priorityDistribution = [], totalIssues = 0 }) {
  if (totalIssues === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No issue analytics yet"
        description="Charts will appear here once issues are created in your projects."
      />
    );
  }

  const statusData = statusDistribution.map((item) => ({
    key: item.status,
    name: STATUS_META[item.status]?.label || item.status,
    count: item.count,
  }));

  const priorityData = priorityDistribution.map((item) => ({
    key: item.priority,
    name: PRIORITY_META[item.priority]?.label || item.priority,
    count: item.count,
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Status Distribution</CardTitle>
          <CardDescription>Issues grouped by current workflow status</CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {statusData.map((entry) => (
                  <Cell key={entry.key} fill={STATUS_COLORS[entry.key] || '#4f46e5'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Priority Distribution</CardTitle>
          <CardDescription>Issues grouped by severity and priority</CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {priorityData.map((entry) => (
                  <Cell key={entry.key} fill={PRIORITY_COLORS[entry.key] || '#4f46e5'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
