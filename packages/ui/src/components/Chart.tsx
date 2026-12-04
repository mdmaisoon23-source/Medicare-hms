import { EmptyState } from "./EmptyState";

const ACCENT = "var(--accent, #0E9F9A)";

const CHART_PALETTE = [
  ACCENT,
  "#3B82F6",
  "#22C55E",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
];

const DONUT_PALETTE = [
  ACCENT,
  "#0E9F9A",
  "#22C55E",
  "#3B82F6",
  "#F59E0B",
  "#EF4444",
];

export interface ChartSeries {
  name: string;
  data: number[];
  color?: string;
}

function formatValue(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const absolute = Math.abs(value);
  if (absolute >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }
  if (absolute >= 1_000) {
    return `${(value / 1_000).toFixed(1)}k`;
  }
  return `${Math.round(value)}`;
}

function getMaxValue(values: number[]): number {
  const max = Math.max(0, ...values);
  if (max <= 0) return 1;

  const magnitude = 10 ** Math.floor(Math.log10(max));
  const normalized = max / magnitude;
  const step =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;

  return step * magnitude;
}

function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[index - 1] ?? points[index];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[index + 2] ?? p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }

  return path;
}

function ChartLegend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
      {items.map((item, index) => (
        <span
          key={`${item.name}-${index}`}
          className="inline-flex items-center gap-1.5"
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          {item.name}
        </span>
      ))}
    </div>
  );
}

export interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
}

export function Sparkline({
  data,
  width = 100,
  height = 40,
  color = "#4F46E5",
}: SparklineProps) {
  if (data.length === 0) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const padding = 4;
  const points = data
    .map((d, i) => {
      const x =
        padding +
        (i / Math.max(data.length - 1, 1)) * (width - padding * 2);
      const y =
        height - padding - ((d - min) / range) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(" ");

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
          <circle
            cx={padding}
            cy={
              height -
              padding -
              ((data[0] - min) / range) * (height - padding * 2)
            }
            r={2}
            fill={color}
          />
          <circle
            cx={width - padding}
            cy={
              height -
              padding -
              ((data[data.length - 1] - min) / range) *
                (height - padding * 2)
            }
            r={2}
            fill={color}
          />
        </>
      )}
    </svg>
  );
}

export interface BarChartProps {
  data?: { label: string; value: number }[];
  series?: ChartSeries[];
  labels?: string[];
  width?: number;
  height?: number;
  color?: string;
  className?: string;
  legend?: boolean;
}

export function BarChart({
  data,
  series,
  labels,
  width = 300,
  height = 150,
  color = "#4F46E5",
  className,
  legend,
}: BarChartProps) {
  const groupedSeries = series && series.length > 0 ? series : null;

  if (!groupedSeries && (!data || data.length === 0)) return null;

  let chartLabels: string[];
  let activeSeries: { name: string; data: number[]; color: string }[];

  if (groupedSeries) {
    const maxLength = Math.max(
      ...groupedSeries.map((item) => item.data.length),
      0,
    );
    chartLabels =
      labels && labels.length > 0
        ? labels
        : Array.from({ length: maxLength }, (_, index) => `${index + 1}`);
    activeSeries = groupedSeries.map((item, index) => ({
      name: item.name,
      data: item.data,
      color: item.color ?? CHART_PALETTE[index % CHART_PALETTE.length],
    }));
  } else {
    const singleData = data ?? [];
    chartLabels = singleData.map((item) => item.label);
    activeSeries = [
      {
        name: "",
        data: singleData.map((item) => item.value),
        color,
      },
    ];
  }

  const maxValue = getMaxValue(activeSeries.flatMap((item) => item.data));
  const plotLeft = 8;
  const plotRight = 8;
  const plotTop = 12;
  const plotBottom = height - 24;
  const plotWidth = width - plotLeft - plotRight;
  const plotHeight = Math.max(plotBottom - plotTop, 1);
  const groupWidth = plotWidth / Math.max(chartLabels.length, 1);
  const barAreaWidth = groupWidth * (activeSeries.length > 1 ? 0.72 : 0.5);
  const barGap =
    activeSeries.length > 1 ? Math.min(3, groupWidth * 0.03) : 0;
  const barWidth = Math.max(
    barAreaWidth / activeSeries.length - barGap,
    1,
  );
  const totalBarsWidth =
    barWidth * activeSeries.length + barGap * (activeSeries.length - 1);

  const showLegend = Boolean(legend && activeSeries.length > 1);

  const chartSvg = (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={
        showLegend
          ? "block w-full h-full"
          : ["block w-full h-full", className].filter(Boolean).join(" ")
      }
      role="img"
      aria-label="Bar chart"
    >
      {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
        const y = plotTop + tick * plotHeight;
        return (
          <line
            key={tick}
            x1={plotLeft}
            x2={width - plotRight}
            y1={y}
            y2={y}
            stroke="#E2E8F0"
            strokeWidth={1}
          />
        );
      })}

      {chartLabels.map((label, labelIndex) => {
        const groupCenter =
          plotLeft + groupWidth * (labelIndex + 0.5);
        const firstBarX = groupCenter - totalBarsWidth / 2;

        return (
          <g key={`${label}-${labelIndex}`}>
            {activeSeries.map((item, seriesIndex) => {
              const value = item.data[labelIndex] ?? 0;
              const barHeight = Math.max(
                (Math.max(value, 0) / maxValue) * plotHeight,
                0,
              );
              const x =
                firstBarX + seriesIndex * (barWidth + barGap);
              const y = plotBottom - barHeight;

              return (
                <rect
                  key={`${item.name}-${seriesIndex}`}
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={item.color}
                  rx={3}
                />
              );
            })}
            <text
              x={groupCenter}
              y={height - 6}
              textAnchor="middle"
              fontSize="10"
              fill="#64748B"
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );

  if (!showLegend) return chartSvg;

  return (
    <div className={["w-full", className].filter(Boolean).join(" ")}>
      {chartSvg}
      <ChartLegend
        items={activeSeries.map((item) => ({
          name: item.name,
          color: item.color,
        }))}
      />
    </div>
  );
}

export interface LineChartProps {
  data?: { label: string; value: number }[];
  series?: ChartSeries[];
  labels?: string[];
  height?: number;
  className?: string;
  legend?: boolean;
  color?: string;
}

export function LineChart({
  data,
  series,
  labels,
  height = 260,
  className,
  legend,
  color = ACCENT,
}: LineChartProps) {
  const providedSeries = series && series.length > 0 ? series : null;
  const singleData = data ?? [];
  let chartLabels: string[];
  let activeSeries: { name: string; data: number[]; color: string }[];

  if (providedSeries) {
    const maxLength = Math.max(
      ...providedSeries.map((item) => item.data.length),
      0,
    );
    chartLabels =
      labels && labels.length > 0
        ? labels
        : Array.from({ length: maxLength }, (_, index) => `${index + 1}`);
    activeSeries = providedSeries.map((item, index) => ({
      name: item.name,
      data: item.data,
      color:
        item.color ??
        (index === 0
          ? color
          : CHART_PALETTE[index % CHART_PALETTE.length]),
    }));
  } else {
    chartLabels = singleData.map((item) => item.label);
    activeSeries =
      singleData.length > 0
        ? [
            {
              name: "",
              data: singleData.map((item) => item.value),
              color,
            },
          ]
        : [];
  }

  if (
    activeSeries.length === 0 ||
    activeSeries.every((item) => item.data.length === 0)
  ) {
    return <EmptyState title="No activity yet" className={className} />;
  }

  const width = 600;
  const plotLeft = 42;
  const plotRight = 16;
  const plotTop = 16;
  const plotBottom = height - 30;
  const plotWidth = width - plotLeft - plotRight;
  const plotHeight = Math.max(plotBottom - plotTop, 1);
  const values = activeSeries.flatMap((item) => item.data);
  const maxValue = getMaxValue(values);
  const pointCount = Math.max(
    chartLabels.length,
    ...activeSeries.map((item) => item.data.length),
    1,
  );

  const xFor = (index: number) =>
    plotLeft +
    (pointCount === 1 ? plotWidth / 2 : (index / (pointCount - 1)) * plotWidth);
  const yFor = (value: number) => {
    const ratio = Math.min(Math.max(value / maxValue, 0), 1);
    return plotTop + plotHeight - ratio * plotHeight;
  };

  const labelStep = Math.max(Math.ceil(chartLabels.length / 8), 1);
  const showLegend = Boolean(
    legend &&
      activeSeries.length > 1 &&
      activeSeries.some((item) => item.name),
  );

  return (
    <div className={["w-full", className].filter(Boolean).join(" ")}>
      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block w-full"
        role="img"
        aria-label="Line chart"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const y = plotTop + tick * plotHeight;
          return (
            <g key={tick}>
              <line
                x1={plotLeft}
                x2={width - plotRight}
                y1={y}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray="3 4"
                strokeWidth={1}
              />
              <text
                x={plotLeft - 8}
                y={y + 3}
                textAnchor="end"
                fontSize="10"
                fill="#94A3B8"
              >
                {formatValue(maxValue * (1 - tick))}
              </text>
            </g>
          );
        })}

        {chartLabels.map((label, index) => {
          if (index % labelStep !== 0 && index !== chartLabels.length - 1) {
            return null;
          }
          return (
            <text
              key={`${label}-${index}`}
              x={xFor(index)}
              y={height - 8}
              textAnchor="middle"
              fontSize="10"
              fill="#64748B"
            >
              {label}
            </text>
          );
        })}

        {activeSeries.map((item, seriesIndex) => {
          const points = item.data.map((value, index) => ({
            x: xFor(index),
            y: yFor(value),
          }));
          const linePath = smoothPath(points);
          const areaPath =
            points.length > 0
              ? `${linePath} L ${points[points.length - 1].x} ${
                  plotTop + plotHeight
                } L ${points[0].x} ${plotTop + plotHeight} Z`
              : "";

          return (
            <g key={`${item.name}-${seriesIndex}`}>
              {points.length > 0 && (
                <path d={areaPath} fill={item.color} opacity={0.12} />
              )}
              {points.length > 0 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke={item.color}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {points.map((point, pointIndex) => (
                <circle
                  key={pointIndex}
                  cx={point.x}
                  cy={point.y}
                  r={3}
                  fill="#FFFFFF"
                  stroke={item.color}
                  strokeWidth={2}
                />
              ))}
            </g>
          );
        })}
      </svg>

      {showLegend && (
        <ChartLegend
          items={activeSeries.map((item) => ({
            name: item.name,
            color: item.color,
          }))}
        />
      )}
    </div>
  );
}

export interface DonutDatum {
  label: string;
  value: number;
  color?: string;
}

export interface DonutProps {
  data: DonutDatum[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
  showLegend?: boolean;
  className?: string;
}

export function Donut({
  data,
  size = 190,
  thickness = 22,
  centerLabel,
  centerValue,
  showLegend = true,
  className,
}: DonutProps) {
  const total = data.reduce(
    (sum, item) => sum + Math.max(item.value, 0),
    0,
  );

  if (data.length === 0 || total <= 0) {
    return <EmptyState title="No activity yet" className={className} />;
  }

  const radius = Math.max((size - thickness) / 2, 1);
  const circumference = 2 * Math.PI * radius;
  const largest = data.reduce((best, item) =>
    item.value > best.value ? item : best,
  );
  const largestPercent = Math.round((Math.max(largest.value, 0) / total) * 100);
  const displayValue = centerValue ?? `${largestPercent}%`;
  const displayLabel = centerLabel ?? largest.label;

  let dashOffset = 0;
  const segments = data.map((item, index) => {
    const percent = Math.max(item.value, 0) / total;
    const dash = percent * circumference;
    const color = item.color ?? DONUT_PALETTE[index % DONUT_PALETTE.length];
    const offset = dashOffset;
    dashOffset += dash;

    return (
      <circle
        key={`${item.label}-${index}`}
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={thickness}
        strokeDasharray={`${dash} ${circumference - dash}`}
        strokeDashoffset={-offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    );
  });

  return (
    <div
      className={["flex flex-col items-center gap-5", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        className="relative inline-flex shrink-0 items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label="Donut chart"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={thickness}
          />
          {segments}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span className="text-3xl font-bold leading-none text-navy">
            {displayValue}
          </span>
          {displayLabel && (
            <span className="mt-1.5 max-w-full truncate text-xs font-medium text-muted">
              {displayLabel}
            </span>
          )}
        </div>
      </div>

      {showLegend && (
        <ul className="w-full space-y-2">
          {data.map((item, index) => {
            const percent = Math.round(
              (Math.max(item.value, 0) / total) * 100,
            );
            const color =
              item.color ?? DONUT_PALETTE[index % DONUT_PALETTE.length];

            return (
              <li
                key={`${item.label}-${index}`}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate text-slate">{item.label}</span>
                </span>
                <span className="shrink-0 font-semibold text-navy">
                  {percent}%
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
