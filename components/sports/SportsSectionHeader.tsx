type SportsSectionHeaderProps = {
  title: string;
  subtitle?: string;
};

export default function SportsSectionHeader({ title, subtitle }: SportsSectionHeaderProps) {
  return (
    <header className="mb-4">
      <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
    </header>
  );
}
