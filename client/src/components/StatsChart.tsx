import React from 'react';

interface Point { x: number; y: number }

export default function StatsChart({ data, height = 120 }: { data: Array<{ date: string; count: number }>; height?: number }) {
  if (!data || data.length === 0) return <div className="text-sm text-muted-foreground">No data</div>;

  const width = 600;
  const padding = 20;
  const counts = data.map(d => d.count);
  const max = Math.max(...counts, 1);
  const stepX = (width - padding * 2) / (data.length - 1 || 1);

  const points: Point[] = data.map((d, i) => ({
    x: padding + i * stepX,
    y: padding + (height - padding * 2) * (1 - d.count / max),
  }));

  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // area path
  const areaPath = `${points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')} L ${padding + (data.length - 1) * stepX} ${height - padding} L ${padding} ${height - padding} Z`;

  return (
    <div className="overflow-auto">
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgba(59,130,246,0.2)" />
            <stop offset="100%" stopColor="rgba(59,130,246,0)" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#g1)" stroke="none" />
        <path d={path} fill="none" stroke="#3b82f6" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={3} fill="#3b82f6" />
        ))}
      </svg>
      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
        {data.map((d) => (
          <div key={d.date}>{new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</div>
        ))}
      </div>
    </div>
  );
}
