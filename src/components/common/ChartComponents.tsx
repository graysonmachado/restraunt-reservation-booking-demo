import React, { useState } from 'react';

// Mini Sparkline for KPI cards
export const MiniSparkline: React.FC<{ data: number[]; color?: string }> = ({ 
  data, 
  color = '#10B981' 
}) => {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 80;
  const height = 24;

  const points = data.map((val, idx) => {
    const x = (idx / (data.length - 1)) * width;
    const y = height - ((val - min) / range) * (height - 6) - 3;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} className="overflow-visible inline-block">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
};

// 7-Day or 7-Week Area Trend Chart
interface AreaChartProps {
  data: { label: string; value: number; secondaryValue?: number }[];
  height?: number;
  valuePrefix?: string;
  valueSuffix?: string;
  metricName?: string;
}

export const AreaTrendChart: React.FC<AreaChartProps> = ({
  data,
  height = 200,
  valuePrefix = '',
  valueSuffix = '',
  metricName = 'Bookings'
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return <div className="h-48 flex items-center justify-center text-xs text-neutral-500">No chart data available</div>;
  }

  const values = data.map(d => d.value);
  const max = Math.max(...values, 1) * 1.15;
  const width = 600;
  const paddingBottom = 26;
  const paddingTop = 16;
  const plotHeight = height - paddingBottom - paddingTop;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (width - 40) + 20;
    const y = paddingTop + plotHeight - (d.value / max) * plotHeight;
    return { x, y, ...d };
  });

  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');
  const areaPoints = `${points[0].x},${height - paddingBottom} ${polylinePoints} ${points[points.length - 1].x},${height - paddingBottom}`;

  return (
    <div className="w-full relative">
      <svg 
        viewBox={`0 0 ${width} ${height}`} 
        className="w-full h-auto overflow-visible select-none"
      >
        <defs>
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C5A059" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#C5A059" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Subtle grid lines */}
        {[0, 0.33, 0.66, 1].map((pct, i) => {
          const y = paddingTop + plotHeight * pct;
          return (
            <line
              key={i}
              x1="20"
              y1={y}
              x2={width - 20}
              y2={y}
              stroke="#262626"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
          );
        })}

        {/* Shaded Area */}
        <polygon fill="url(#areaGradient)" points={areaPoints} />

        {/* Line */}
        <polyline
          fill="none"
          stroke="#C5A059"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polylinePoints}
        />

        {/* Data points and labels */}
        {points.map((p, i) => {
          const isHovered = hoveredIdx === i;
          return (
            <g 
              key={i} 
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 6 : 4}
                className={`transition-all ${isHovered ? 'fill-amber-400 stroke-neutral-900 stroke-2' : 'fill-amber-500'}`}
              />
              <text
                x={p.x}
                y={height - 8}
                textAnchor="middle"
                className="text-[11px] fill-neutral-400 font-sans"
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Hover Tooltip */}
      {hoveredIdx !== null && (
        <div 
          className="absolute -top-3 left-1/2 -translate-x-1/2 bg-neutral-800 border border-neutral-700 px-3 py-1.5 rounded-lg shadow-xl text-xs pointer-events-none flex items-center gap-2"
        >
          <span className="text-neutral-400">{data[hoveredIdx].label}:</span>
          <span className="font-semibold text-amber-300 font-mono">
            {valuePrefix}{data[hoveredIdx].value.toLocaleString()}{valueSuffix}
          </span>
          <span className="text-neutral-500">({metricName})</span>
        </div>
      )}
    </div>
  );
};

// Bar chart for Reservations by Time Slot
interface BarChartProps {
  data: { slot: string; count: number; capacity?: number }[];
  height?: number;
}

export const TimeSlotBarChart: React.FC<BarChartProps> = ({ data, height = 200 }) => {
  const max = Math.max(...data.map(d => d.count), 6);
  const width = 500;
  const barWidth = 32;
  const paddingBottom = 28;
  const plotHeight = height - paddingBottom - 16;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
        {data.map((item, i) => {
          const x = (i / (data.length - 1 || 1)) * (width - 60) + 30;
          const barHeight = (item.count / max) * plotHeight;
          const y = height - paddingBottom - barHeight;

          return (
            <g key={i} className="group cursor-pointer">
              {/* Bar background slot */}
              <rect
                x={x - barWidth / 2}
                y={16}
                width={barWidth}
                height={plotHeight}
                rx="4"
                fill="#262626"
                opacity="0.4"
              />
              {/* Active Bar */}
              <rect
                x={x - barWidth / 2}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="4"
                className="fill-amber-600 group-hover:fill-amber-500 transition-colors"
              />
              {/* Value text atop bar */}
              {item.count > 0 && (
                <text
                  x={x}
                  y={y - 6}
                  textAnchor="middle"
                  className="text-[10px] fill-amber-300 font-mono font-medium"
                >
                  {item.count}
                </text>
              )}
              {/* Time slot label */}
              <text
                x={x}
                y={height - 8}
                textAnchor="middle"
                className="text-[11px] fill-neutral-400 font-sans"
              >
                {item.slot}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// Donut Chart for Booking Status Breakdown
interface DonutItem {
  label: string;
  count: number;
  color: string;
}

export const DonutDistributionChart: React.FC<{ items: DonutItem[] }> = ({ items }) => {
  const total = items.reduce((sum, item) => sum + item.count, 0) || 1;
  const size = 160;
  const radius = 64;
  const strokeWidth = 20;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedAngle = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 justify-center">
      <div className="relative w-40 h-40 shrink-0">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
          {items.map((item, idx) => {
            const fraction = item.count / total;
            const strokeDasharray = `${fraction * circumference} ${circumference}`;
            const strokeDashoffset = -accumulatedAngle * circumference;
            accumulatedAngle += fraction;

            return (
              <circle
                key={idx}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth={strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                className="transition-all hover:opacity-80"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-bold font-mono text-neutral-100">{total}</span>
          <span className="text-[10px] uppercase tracking-wider text-neutral-400">Total</span>
        </div>
      </div>

      <div className="space-y-2 text-xs">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
              <span className="text-neutral-300">{item.label}</span>
            </div>
            <span className="font-mono text-neutral-100 font-semibold">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
