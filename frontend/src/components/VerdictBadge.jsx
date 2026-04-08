import React from 'react';

/**
 * VerdictBadge — Animated verdict indicator.
 * 🔥 VIRAL (>=85) | ⚡ LIKELY (>=60) | 🌊 BORDERLINE (>=40) | ❌ DEAD (<40)
 */
const VerdictBadge = ({ score }) => {
  const getVerdict = () => {
    if (score >= 85) return {
      emoji: '🔥',
      label: 'VIRAL',
      colors: { from: '#ff6b35', to: '#f7c59f' },
      glow: 'rgba(255, 107, 53, 0.6)',
      pulse: '#ff6b35',
      description: 'This is going to explode!',
    };
    if (score >= 60) return {
      emoji: '⚡',
      label: 'LIKELY',
      colors: { from: '#a855f7', to: '#06b6d4' },
      glow: 'rgba(168, 85, 247, 0.6)',
      pulse: '#a855f7',
      description: 'Strong viral potential',
    };
    if (score >= 40) return {
      emoji: '🌊',
      label: 'BORDERLINE',
      colors: { from: '#fbbf24', to: '#f97316' },
      glow: 'rgba(251, 191, 36, 0.5)',
      pulse: '#fbbf24',
      description: 'Hit or miss territory',
    };
    return {
      emoji: '❌',
      label: 'DEAD',
      colors: { from: '#ef4444', to: '#991b1b' },
      glow: 'rgba(239, 68, 68, 0.5)',
      pulse: '#ef4444',
      description: 'Needs major rework',
    };
  };

  const verdict = getVerdict();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      {/* Main badge */}
      <div
        style={{
          background: `linear-gradient(135deg, ${verdict.colors.from}, ${verdict.colors.to})`,
          borderRadius: '50px',
          padding: '10px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: `0 0 30px ${verdict.glow}, 0 0 60px ${verdict.glow.replace('0.6', '0.2')}`,
          animation: 'pulse-badge 2s ease-in-out infinite',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Shimmer overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)',
            animation: 'shimmer-badge 2s ease-in-out infinite',
          }}
        />
        <span style={{ fontSize: '1.4rem' }}>{verdict.emoji}</span>
        <span
          style={{
            fontFamily: "'Orbitron', sans-serif",
            fontWeight: 900,
            fontSize: '1.1rem',
            color: 'white',
            letterSpacing: '0.1em',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {verdict.label}
        </span>
      </div>

      {/* Description */}
      <p style={{ color: 'rgba(148, 163, 184, 0.8)', fontSize: '0.8rem', textAlign: 'center' }}>
        {verdict.description}
      </p>

      <style>{`
        @keyframes pulse-badge {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.03); }
        }
        @keyframes shimmer-badge {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default VerdictBadge;
