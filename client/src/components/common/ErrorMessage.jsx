import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

export function ErrorMessage({ title = 'Something went wrong', message, onRetry }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
        <div>
          {title && <p className="font-medium text-red-800">{title}</p>}
          <p className="text-red-700">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
