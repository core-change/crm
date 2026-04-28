export function Progress({ value }: { value: number }) {
  return (
    <div className="h-2 w-full rounded-full bg-muted">
      <div className="h-2 rounded-full bg-slate-900 transition-all dark:bg-white" style={{ width: `${Math.min(value, 100)}%` }} />
    </div>
  );
}
