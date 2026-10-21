import type { ExamMap } from "@/lib/exam";

// Plan for IELTS-style map labelling: landmarks are named, spots to identify are lettered.
export default function ExamMapView({ map, title }: { map: ExamMap; title?: string }) {
  return (
    <figure className="mt-3">
      <svg
        viewBox={`0 0 ${map.width} ${map.height}`}
        role="img"
        aria-label={title ?? "Map for the questions below"}
        className="h-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-[#f6f8f1]"
      >
        {map.features.map((feature) => {
          const cx = feature.x + feature.w / 2;
          const cy = feature.y + feature.h / 2;
          return (
            <g key={feature.label}>
              {feature.shape === "ellipse" ? (
                <ellipse cx={cx} cy={cy} rx={feature.w / 2} ry={feature.h / 2} fill="#cfe5f6" stroke="#7aa7c7" />
              ) : (
                <rect
                  x={feature.x}
                  y={feature.y}
                  width={feature.w}
                  height={feature.h}
                  rx={feature.shape === "path" ? 0 : 6}
                  fill={feature.shape === "path" ? "#e7dcc6" : "#ffffff"}
                  stroke={feature.shape === "path" ? "none" : "#94a3b8"}
                />
              )}
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize="12" fill="#334155" fontFamily="sans-serif">
                {feature.label}
              </text>
            </g>
          );
        })}
        {map.spots.map((spot) => (
          <g key={spot.id}>
            <circle cx={spot.x} cy={spot.y} r="14" fill="#1d4ed8" />
            <text x={spot.x} y={spot.y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#ffffff" fontFamily="sans-serif">
              {spot.id}
            </text>
          </g>
        ))}
        {map.compass && (
          <g transform={`translate(${map.width - 26} 30)`}>
            <path d="M0 -16 L6 4 L0 0 L-6 4 Z" fill="#334155" />
            <text y="18" textAnchor="middle" fontSize="11" fill="#334155" fontFamily="sans-serif">
              N
            </text>
          </g>
        )}
      </svg>
    </figure>
  );
}
