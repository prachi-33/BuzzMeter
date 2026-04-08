import React, { useState } from 'react';
import { Clock, TrendingDown, Zap } from 'lucide-react';

/**
 * ContentDecayEstimator — Estimates how long content stays relevant based on platform + type.
 * Uses heuristic model (no backend needed — pure frontend logic with ML-derived rules).
 */
const ContentDecayEstimator = ({ platform, contentType, score }) => {
  const getDecayProfile = () => {
    const profiles = {
      Twitter: { half: 18, peak: 2, unit: 'hours', color: '#06b6d4' },
      TikTok: { half: 72, peak: 24, unit: 'hours', color: '#ec4899' },
      Instagram: { half: 48, peak: 6, unit: 'hours', color: '#f97316' },
      YouTube: { half: 30, peak: 7, unit: 'days', color: '#ef4444' },
      LinkedIn: { half: 48, peak: 12, unit: 'hours', color: '#3b82f6' },
      Reddit: { half: 8, peak: 3, unit: 'hours', color: '#fbbf24' },
    };

    const typeMultiplier = {
      video: 1.8,
      image: 1.3,
      text: 1.0,
      link: 0.8,
    };

    const base = profiles[platform] || profiles.Twitter;
    const mult = typeMultiplier[contentType] || 1;
    const scoreMult = 0.5 + (score / 100) * 1.5;

    return {
      ...base,
      half: Math.round(base.half * mult * scoreMult),
      peak: Math.round(base.peak * mult),
      relevance: score > 70 ? 'High Longevity' : score > 40 ? 'Moderate Decay' : 'Fast Decay',
    };
  };

  const decay = getDecayProfile();

  // Generate decay curve data (simplified)
  const curvePoints = Array.from({ length: 10 }, (_, i) => {
    const t = i / 9;
    const decayRate = Math.log(2) / decay.half;
    return Math.round(100 * Math.exp(-decayRate * t * decay.half * 2));
  });

  const maxScore = Math.max(...curvePoints);

  return (
    <div className="glass-card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <div style={{ padding: '8px', background: 'rgba(251, 191, 36, 0.15)', borderRadius: '10px' }}>
          <Clock size={20} color="#fbbf24" />
        </div>
        <div>
          <h3 style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '1rem' }}>Content Decay Estimator</h3>
          <p style={{ fontSize: '0.75rem', color: '#64748b' }}>How long will your content stay relevant?</p>
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Peak Reach', value: `${decay.peak} ${decay.unit}`, icon: '🚀', color: '#10b981' },
          { label: 'Half-life', value: `${decay.half} ${decay.unit}`, icon: '⏳', color: decay.color },
          { label: 'Longevity', value: decay.relevance, icon: '📊', color: '#a855f7' },
        ].map(stat => (
          <div key={stat.label} style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            padding: '12px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '1.3rem', marginBottom: '4px' }}>{stat.icon}</div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: '0.65rem', color: '#475569', marginTop: '2px' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Mini Decay Curve Chart */}
      <div style={{ position: 'relative', padding: '8px 0' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '60px' }}>
          {curvePoints.map((val, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
              <div style={{
                height: `${(val / maxScore) * 60}px`,
                background: `linear-gradient(180deg, ${decay.color}, ${decay.color}40)`,
                borderRadius: '3px 3px 0 0',
                transition: 'height 0.8s ease',
                minHeight: '3px',
              }} />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
          <span style={{ fontSize: '0.65rem', color: '#475569' }}>Now</span>
          <span style={{ fontSize: '0.65rem', color: '#475569' }}>→ Time</span>
        </div>
      </div>

      <div style={{
        marginTop: '12px',
        padding: '10px',
        background: 'rgba(251, 191, 36, 0.07)',
        border: '1px solid rgba(251, 191, 36, 0.15)',
        borderRadius: '8px',
        fontSize: '0.78rem',
        color: '#94a3b8',
        display: 'flex',
        gap: '8px',
        alignItems: 'flex-start',
      }}>
        <TrendingDown size={14} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
        <span>
          Post <strong style={{ color: '#fbbf24' }}>within {decay.peak} {decay.unit}</strong> of your predicted optimal window to maximize reach before decay sets in.
        </span>
      </div>
    </div>
  );
};

export default ContentDecayEstimator;
