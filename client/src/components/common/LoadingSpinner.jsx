import { Loader2 } from 'lucide-react';

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

export function LoadingSpinner({ size = 'md', label = 'Loading...', fullPage = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-2 text-slate-500" role="status">
      <Loader2 className={`animate-spin text-indigo-600 ${SIZE_CLASSES[size] || SIZE_CLASSES.md}`} />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );

  if (fullPage) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-50">{content}</div>;
  }

  return <div className="flex items-center justify-center py-8">{content}</div>;
}
