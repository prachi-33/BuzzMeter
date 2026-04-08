import React from 'react';

// Though prompt mentioned Recharts, Doughnut is better built with plain CSS SVG 
// for this type of clean gauge. We'll use a pure SVG implementation for a stunning gauge.
export const ScoreGauge = ({ score }) => {
  const radius = 60;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let color = score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  let label = score >= 80 ? 'VIRAL!' : score >= 50 ? 'GOOD' : 'POOR';

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg
        height={radius * 2}
        width={radius * 2}
        className="transform -rotate-90 origin-center"
      >
        <circle
          stroke="#f1f5f9"
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset: 0 }}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset, transition: "stroke-dashoffset 1s ease-in-out" }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pt-1">
        <span className="text-4xl font-black text-slate-800 tracking-tighter" style={{ color: color }}>
          {score}
        </span>
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight uppercase" style={{ color: color }}>
        {label}
      </p>
    </div>
  );
};
