import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export const FeatureChart = ({ shapData }) => {
  if (!shapData || shapData.length === 0) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: '#334155' }}>
        No SHAP data available.
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0];
    return (
      <div style={{
        background: 'rgba(13, 22, 38, 0.95)',
        border: '1px solid rgba(168, 85, 247, 0.3)',
        borderRadius: '8px',
        padding: '10px 14px',
        fontSize: '0.8rem',
        color: '#f1f5f9',
      }}>
        <div style={{ fontWeight: 700, marginBottom: '4px' }}>{d.payload.name}</div>
        <div style={{ color: d.value > 0 ? '#10b981' : '#ef4444' }}>
          Impact: {d.value > 0 ? '+' : ''}{d.value.toFixed(4)}
        </div>
      </div>
    );
  };

  return (
    <div style={{ width: '100%', height: '200px', marginTop: '8px', minWidth: 0 }}>
      <ResponsiveContainer width="100%" height={200} minWidth={0} minHeight={0}>
        <BarChart
          data={shapData}
          layout="vertical"
          margin={{ top: 2, right: 20, left: 60, bottom: 2 }}
        >
          <XAxis type="number" hide />
          <YAxis
            dataKey="name"
            type="category"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'Inter' }}
            width={90}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(168,85,247,0.06)' }} />
          <Bar dataKey="value" radius={[0, 6, 6, 0]}>
            {shapData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.value > 0
                  ? `url(#greenGrad${index})`
                  : `url(#redGrad${index})`
                }
              />
            ))}
          </Bar>
          <defs>
            {shapData.map((entry, index) => (
              <React.Fragment key={index}>
                <linearGradient id={`greenGrad${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.9} />
                </linearGradient>
                <linearGradient id={`redGrad${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="#f97316" stopOpacity={0.9} />
                </linearGradient>
              </React.Fragment>
            ))}
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
