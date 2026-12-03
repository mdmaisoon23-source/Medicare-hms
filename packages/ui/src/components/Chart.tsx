import * as React from "react";

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
}

export function Sparkline({ data, width = 100, height = 40, color = "#4F46E5" }: SparklineProps) {
  if (data.length === 0) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const padding = 4;
  const points = data.map((d, i) => {
    const x = padding + (i / Math.max(data.length - 1, 1)) * (width - padding * 2);
    const y = height - padding - ((d - min) / range) * (height - padding * 2);
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg width={width} height={height} className="block w-full h-full">
      <path
        d={`M${points}`}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {data.length > 0 && (
        <>
          <circle cx={padding} cy={height - padding - ((data[0] - min) / range) * (height - padding * 2)} r={2} fill={color} />
          <circle cx={width - padding} cy={height - padding - ((data[data.length - 1] - min) / range) * (height - padding * 2)} r={2} fill={color} />
        </>
      )}
    </svg>
  );
}

interface BarChartProps {
  data: { label: string; value: number }[];
  width?: number;
  height?: number;
  color?: string;
}

export function BarChart({ data, width = 300, height = 150, color = "#4F46E5" }: BarChartProps) {
  if (data.length === 0) return null;

  const max = Math.max(...data.map((d) => d.value)) || 1;
  const barWidth = width / (data.length * 2);
  const gap = width / data.length - barWidth;

  return (
    <svg width={width} height={height} className="block w-full h-full">
      {data.map((d, i) => {
        const barHeight = (d.value / max) * (height - 30);
        const x = gap + i * (barWidth + gap);
        const y = height - barHeight - 20;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barWidth} height={barHeight} fill={color} rx={2} />
            <text x={x + barWidth / 2} y={height - 5} textAnchor="middle" fontSize="10" fill="#666">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
