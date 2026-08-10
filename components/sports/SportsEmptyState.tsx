type SportsEmptyStateProps = {
  message: string;
};

export default function SportsEmptyState({ message }: SportsEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-sm text-slate-600">
      {message}
    </div>
  );
}
