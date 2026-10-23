import type { ExamChart } from "@/lib/exam";

const COLORS = ["#1d4ed8", "#0d9488", "#d97706", "#9333ea"];

// Charts for IELTS Academic Writing Task 1. Server-renderable SVG, readable in print.
export default function ExamChartView({ chart }: { chart: ExamChart }) {
  if (chart.kind === "table") {
    return (
      <figure className="mt-3 overflow-x-auto">
        <figcaption className="mb-2 text-sm font-semibold text-slate-900">{chart.title}</figcaption>
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr>
              {chart.columns.map((column) => (
                <th key={column} className="border border-slate-300 bg-slate-100 px-3 py-2 text-left font-semibold">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chart.rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="border border-slate-300 px-3 py-2">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    );
  }

  const width = 560;
  const height = 300;
  const left = 46;
  const right = 12;
  const top = 16;
  const bottom = 40;
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const max = Math.max(...chart.series.flatMap((s) => s.values));
  const niceMax = Math.ceil(max / 50) * 50 || 10;
  const ticks = 5;
  const y = (value: number) => top + plotH - (value / niceMax) * plotH;
  const groupW = plotW / chart.categories.length;

  return (
    <figure className="mt-3">
      <figcaption className="mb-2 text-sm font-semibold text-slate-900">{chart.title}</figcaption>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={chart.title} className="h-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white">
        {Array.from({ length: ticks + 1 }, (_, i) => {
          const value = (niceMax / ticks) * i;
          return (
            <g key={i}>
              <line x1={left} x2={width - right} y1={y(value)} y2={y(value)} stroke="#e2e8f0" />
              <text x={left - 6} y={y(value) + 4} textAnchor="end" fontSize="11" fill="#475569" fontFamily="sans-serif">
                {Math.round(value)}
              </text>
            </g>
          );
        })}
        <text x={12} y={top + plotH / 2} fontSize="11" fill="#475569" fontFamily="sans-serif" transform={`rotate(-90 12 ${top + plotH / 2})`} textAnchor="middle">
          {chart.unit}
        </text>
        {chart.categories.map((category, ci) => (
          <text key={category} x={left + groupW * ci + groupW / 2} y={height - bottom + 18} textAnchor="middle" fontSize="11" fill="#334155" fontFamily="sans-serif">
            {category}
          </text>
        ))}
        {chart.kind === "bar"
          ? chart.series.map((series, si) => {
              const barW = (groupW * 0.75) / chart.series.length;
              return series.values.map((value, ci) => (
                <rect
                  key={`${si}-${ci}`}
                  x={left + groupW * ci + groupW * 0.125 + barW * si}
                  y={y(value)}
                  width={barW - 2}
                  height={top + plotH - y(value)}
                  fill={COLORS[si % COLORS.length]}
                >
                  <title>{`${series.name}, ${chart.categories[ci]}: ${value}`}</title>
                </rect>
              ));
            })
          : chart.series.map((series, si) => (
              <g key={series.name}>
                <polyline
                  fill="none"
                  stroke={COLORS[si % COLORS.length]}
                  strokeWidth="2.5"
                  points={series.values.map((value, ci) => `${left + groupW * ci + groupW / 2},${y(value)}`).join(" ")}
                />
                {series.values.map((value, ci) => (
                  <circle key={ci} cx={left + groupW * ci + groupW / 2} cy={y(value)} r="3.5" fill={COLORS[si % COLORS.length]}>
                    <title>{`${series.name}, ${chart.categories[ci]}: ${value}`}</title>
                  </circle>
                ))}
              </g>
            ))}
      </svg>
      <ul className="mt-2 flex flex-wrap gap-4 text-xs text-slate-700">
        {chart.series.map((series, si) => (
          <li key={series.name} className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm" style={{ background: COLORS[si % COLORS.length] }} />
            {series.name}
          </li>
        ))}
      </ul>
    </figure>
  );
}
