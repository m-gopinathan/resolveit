const VARIANT_CLASSES = {
  default: 'bg-slate-100 text-slate-700 border-slate-200',
  primary: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200',
  purple: 'bg-purple-50 text-purple-700 border-purple-200',
};

const SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
};

export function Badge({ children, variant = 'default', size = 'sm', className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.default} ${SIZE_CLASSES[size] || SIZE_CLASSES.sm} ${className}`}
    >
      {children}
    </span>
  );
}
