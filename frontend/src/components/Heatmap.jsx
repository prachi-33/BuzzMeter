import React from 'react';

export const Heatmap = ({ heatmapData, absolutePeak }) => {
  if (!heatmapData || heatmapData.length === 0) return null;

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getColor = (score) => {
    if (score >= 85) return `rgba(168, 85, 247, ${0.5 + score / 200})`;
    if (score >= 70) return `rgba(6, 182, 212, ${0.4 + score / 200})`;
    if (score >= 50) return `rgba(16, 185, 129, ${0.3 + score / 200})`;
    if (score >= 30) return `rgba(251, 191, 36, ${0.25 + score / 200})`;
    return `rgba(239, 68, 68, ${0.15 + score / 300})`;
  };

  const getGlow = (score) => {
    if (score >= 85) return '0 0 6px rgba(168, 85, 247, 0.6)';
    if (score >= 70) return '0 0 5px rgba(6, 182, 212, 0.4)';
    return 'none';
  };

  return (
    <div>
      {/* Peak window badge */}
      {absolutePeak && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(6,182,212,0.1))',
          border: '1px solid rgba(168,85,247,0.2)',
          borderRadius: '14px',
          padding: '16px',
          marginBottom: '20px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>
            🏆 Absolute Peak Window
          </div>
          <div style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: '1.5rem',
            fontWeight: 900,
            background: 'linear-gradient(135deg, #a855f7, #06b6d4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            {absolutePeak.day} at {absolutePeak.hour}:00
          </div>
          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
            Estimated viral chance: <span style={{ color: '#a855f7', fontWeight: 700 }}>{absolutePeak.score}%</span>
          </div>
        </div>
      )}

      {/* Heatmap grid */}
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: '560px' }}>
          {/* Hour headers */}
          <div style={{ display: 'flex', marginBottom: '4px' }}>
            <div style={{ width: '36px', flexShrink: 0 }} />
            {hours.map(h => (
              <div key={h} style={{
                flex: 1,
                textAlign: 'center',
                fontSize: '9px',
                color: '#334155',
                fontWeight: 600,
              }}>
                {h % 6 === 0 ? `${h}h` : ''}
              </div>
            ))}
          </div>

          {/* Day rows */}
          {days.map((dayName, dayIndex) => (
            <div key={dayName} style={{ display: 'flex', marginBottom: '3px', alignItems: 'center' }}>
              <div style={{
                width: '36px',
                flexShrink: 0,
                fontSize: '10px',
                fontWeight: 600,
                color: '#475569',
                textAlign: 'right',
                paddingRight: '8px',
              }}>
                {dayName}
              </div>
              {hours.map(hour => {
                const cell = heatmapData.find(d => d.day === dayIndex && d.hour === hour);
                const score = cell ? cell.score : 0;
                return (
                  <div
                    key={`${dayIndex}-${hour}`}
                    title={`${dayName} ${hour}:00 — ${score}% viral`}
                    style={{
                      flex: 1,
                      aspectRatio: '1',
                      marginLeft: '2px',
                      borderRadius: '3px',
                      background: getColor(score),
                      boxShadow: getGlow(score),
                      transition: 'all 0.2s',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'scale(1.5)';
                      e.currentTarget.style.zIndex = '10';
                      e.currentTarget.style.position = 'relative';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.zIndex = '0';
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginTop: '12px', gap: '8px' }}>
        <span style={{ fontSize: '0.7rem', color: '#334155' }}>Low</span>
        <div style={{ display: 'flex', gap: '3px' }}>
          {['#ef4444', '#fbbf24', '#10b981', '#06b6d4', '#a855f7'].map(color => (
            <div key={color} style={{ width: '14px', height: '10px', borderRadius: '2px', background: color + '80' }} />
          ))}
        </div>
        <span style={{ fontSize: '0.7rem', color: '#334155' }}>High</span>
      </div>
    </div>
  );
};
