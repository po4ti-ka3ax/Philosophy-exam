export default function ProgressBar({ value, small = false }: { value: number; small?: boolean }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${small ? 'h-1.5' : 'h-2.5'}`}
    >
      <div className="h-full rounded-full bg-indigo-600 transition-all duration-300" style={{ width: `${v}%` }} />
    </div>
  );
}
