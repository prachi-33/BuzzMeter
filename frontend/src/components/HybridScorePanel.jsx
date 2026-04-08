import React, { useState } from 'react';
import { Zap, Brain, TrendingUp, AlertTriangle, CheckCircle, Lightbulb, Info } from 'lucide-react';

// ─── Platform colour palette ──────────────────────────────────────────────────
const PLATFORM_COLORS = {
  youtube:   '#ef4444',
  instagram: '#f97316',
  twitter:   '#06b6d4',
  tiktok:    '#ec4899',
  linkedin:  '#3b82f6',
  reddit:    '#f97316',
};

// ─── Mini radial arc for the split dial ───────────────────────────────────────
function SplitArc({ mlWeight, llmWeight, platform }) {
  const color = PLATFORM_COLORS[platform?.toLowerCase()] || '#a855f7';
  const r = 54;
  const cx = 70;
  const cy = 70;
  const circ = 2 * Math.PI * r;

  // ML slice (starts at top, clockwise)
  const mlDash  = circ * mlWeight;
  const llmDash = circ * llmWeight;

  return (
    <svg width="140" height="140" viewBox="0 0 140 140">
      {/* Track */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="14" />
      {/* ML portion — purple */}
      <circle
        cx={cx} cy={cy} r={r} fill="none"
        stroke="#a855f7"
        strokeWidth="14"
        strokeDasharray={`${mlDash} ${circ - mlDash}`}
        strokeLinecap="round"
        strokeDashoffset={circ * 0.25}  /* start at top */
        style={{ transition: 'stroke-dasharray 1s ease' }}
      />
      {/* LLM portion — platform colour */}
      <circle
        cx={cx} cy={cy} r={r} fill="none"
        stroke={color}
        strokeWidth="14"
        strokeDasharray={`${llmDash} ${circ - llmDash}`}
        strokeLinecap="round"
        strokeDashoffset={circ * 0.25 - mlDash}
        style={{ transition: 'stroke-dasharray 1s ease' }}
      />
      {/* Centre label */}
      <text x={cx} y={cy - 8} textAnchor="middle" fill="#f1f5f9" fontSize="22" fontWeight="900" fontFamily="Orbitron, sans-serif">
        {Math.round((mlWeight * 100))}
      </text>
      <text x={cx} y={cy + 10} textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="600">
        ML %
      </text>
    </svg>
  );
}

// ─── Thin score bar ───────────────────────────────────────────────────────────
function ScoreBar({ label, value, color }) {
  return (
    <div style={{ marginBottom: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
        <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: '0.75rem', color, fontWeight: 800 }}>{value}</span>
      </div>
      <div style={{ height: '5px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${value}%`,
          background: `linear-gradient(90deg, ${color}80, ${color})`,
          borderRadius: '99px',
          transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)',
        }} />
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function HybridScorePanel({ hybridData, platform }) {
  const [expanded, setExpanded] = useState(false);

  if (!hybridData) return null;

  const {
    final_score, ml_score, llm_score,
    ml_weight, llm_weight,
    data_freshness,
    trend_alignment, platform_fit, hook_strength, share_trigger,
    reasoning,
    trend_signals = [],
    content_strengths = [],
    content_weaknesses = [],
    current_trend_tip,
  } = hybridData;

  const platformKey = platform?.toLowerCase() || 'twitter';
  const color = PLATFORM_COLORS[platformKey] || '#a855f7';

  const isTikTok   = platformKey === 'tiktok';
  const freshnessColor = data_freshness === 'LLM-only' ? '#ec4899' : '#10b981';

  return (
    <div className="glass-card" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
      {/* Glow accent */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
        background: `linear-gradient(90deg, #a855f7, ${color})`,
        borderRadius: '20px 20px 0 0',
      }} />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ padding: '8px', background: 'rgba(168,85,247,0.15)', borderRadius: '10px' }}>
            <Brain size={18} color="#a855f7" />
          </div>
          <div>
            <h3 style={{ fontWeight: 800, color: '#f1f5f9', fontSize: '0.95rem', margin: 0 }}>
              Hybrid Score
            </h3>
            <div style={{ fontSize: '0.7rem', color: '#475569', marginTop: '2px' }}>
              ML Model + LLM Trend Intelligence
            </div>
          </div>
        </div>
        {/* Freshness badge */}
        <span style={{
          padding: '4px 10px',
          borderRadius: '20px',
          fontSize: '0.68rem',
          fontWeight: 700,
          background: `${freshnessColor}18`,
          border: `1px solid ${freshnessColor}40`,
          color: freshnessColor,
        }}>
          {data_freshness}
        </span>
      </div>

      {/* Score row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
        {/* Arc dial */}
        <div style={{ flexShrink: 0 }}>
          <SplitArc mlWeight={ml_weight} llmWeight={llm_weight} platform={platform} />
        </div>

        {/* Score breakdown */}
        <div style={{ flex: 1 }}>
          {/* Final hybrid score */}
          <div style={{
            display: 'flex', alignItems: 'baseline', gap: '6px',
            marginBottom: '14px',
          }}>
            <span style={{
              fontFamily: 'Orbitron, sans-serif',
              fontSize: '2.8rem',
              fontWeight: 900,
              background: `linear-gradient(135deg, #a855f7, ${color})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              lineHeight: 1,
            }}>{final_score}</span>
            <span style={{ color: '#475569', fontSize: '0.85rem', fontWeight: 600 }}>/100</span>
          </div>

          {/* ML vs LLM bar pair */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                padding: '3px 8px', borderRadius: '6px',
                background: 'rgba(168,85,247,0.12)',
                border: '1px solid rgba(168,85,247,0.2)',
                fontSize: '0.7rem', fontWeight: 700, color: '#a855f7',
                whiteSpace: 'nowrap',
              }}>
                ML {Math.round(ml_weight * 100)}%
              </div>
              <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', width: `${ml_score}%`,
                  background: 'linear-gradient(90deg, #7c3aed, #a855f7)',
                  borderRadius: '99px', transition: 'width 1.2s ease',
                }} />
              </div>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#a855f7', width: '28px', textAlign: 'right' }}>{ml_score}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                padding: '3px 8px', borderRadius: '6px',
                background: `${color}18`,
                border: `1px solid ${color}40`,
                fontSize: '0.7rem', fontWeight: 700, color,
                whiteSpace: 'nowrap',
              }}>
                LLM {Math.round(llm_weight * 100)}%
              </div>
              <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', width: `${llm_score}%`,
                  background: `linear-gradient(90deg, ${color}80, ${color})`,
                  borderRadius: '99px', transition: 'width 1.2s ease',
                }} />
              </div>
              <span style={{ fontSize: '0.72rem', fontWeight: 800, color, width: '28px', textAlign: 'right' }}>{llm_score}</span>
            </div>
          </div>

          {/* TikTok notice */}
          {isTikTok && (
            <div style={{
              marginTop: '10px',
              padding: '8px 12px',
              background: 'rgba(236,72,153,0.08)',
              border: '1px solid rgba(236,72,153,0.2)',
              borderRadius: '8px',
              fontSize: '0.7rem',
              color: '#ec4899',
              display: 'flex', alignItems: 'center', gap: '6px',
            }}>
              <Info size={12} />
              TikTok wasn't in training data — LLM drives 90% of this score
            </div>
          )}
        </div>
      </div>

      {/* ML-only fallback warning */}
      {data_freshness === 'ML-only (Groq unavailable)' && (
        <div style={{
          marginBottom: '16px',
          padding: '10px 14px',
          background: 'rgba(251,191,36,0.07)',
          border: '1px solid rgba(251,191,36,0.2)',
          borderRadius: '10px',
          fontSize: '0.78rem',
          color: '#fde68a',
          display: 'flex', alignItems: 'flex-start', gap: '8px',
        }}>
          <span style={{ fontSize: '1rem', flexShrink: 0 }}>⚠️</span>
          <span>
            <strong>Groq API key not configured.</strong> Showing ML-only score.{' '}
            Add your free key at{' '}
            <a href="https://console.groq.com" target="_blank" rel="noreferrer"
              style={{ color: '#fbbf24', textDecoration: 'underline' }}>
              console.groq.com
            </a>
            {' '}→ paste it in <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 5px', borderRadius: '4px' }}>backend/.env</code>
            {' '}→ restart server.
          </span>
        </div>
      )}

      {/* LLM signal scores — only show when LLM data is available */}
      {trend_alignment != null && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '0.72rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
            LLM Sub-scores
          </div>
          <ScoreBar label="Trend Alignment"  value={trend_alignment} color={color} />
          <ScoreBar label="Platform Fit"     value={platform_fit}    color="#06b6d4" />
          <ScoreBar label="Hook Strength"    value={hook_strength}   color="#fbbf24" />
          <ScoreBar label="Share Trigger"    value={share_trigger}   color="#10b981" />
        </div>
      )}

      {/* LLM reasoning */}
      {reasoning && (
        <div style={{
          padding: '12px 14px',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '10px',
          fontSize: '0.8rem',
          color: '#94a3b8',
          lineHeight: 1.6,
          marginBottom: '16px',
        }}>
          <span style={{ color: '#a855f7', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
            🤖 LLM Reasoning
          </span>
          {reasoning}
        </div>
      )}

      {/* Expand toggle */}
      <button
        onClick={() => setExpanded(p => !p)}
        style={{
          width: '100%',
          padding: '9px',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '8px',
          color: '#475569',
          cursor: 'pointer',
          fontSize: '0.78rem',
          fontWeight: 600,
          transition: 'all 0.2s',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(168,85,247,0.08)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
      >
        {expanded ? '▲ Hide Details' : '▼ Show Trend Signals & Tips'}
      </button>

      {/* Expanded section */}
      {expanded && (
        <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px', animation: 'fade-up 0.3s ease-out' }}>

          {/* Trend signals */}
          {trend_signals.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <TrendingUp size={14} color="#06b6d4" />
                <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>
                  Detected Trend Signals
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {trend_signals.map((s, i) => (
                  <div key={i} style={{
                    padding: '7px 12px',
                    background: 'rgba(6,182,212,0.06)',
                    border: '1px solid rgba(6,182,212,0.12)',
                    borderRadius: '8px',
                    fontSize: '0.78rem',
                    color: '#94a3b8',
                  }}>🔵 {s}</div>
                ))}
              </div>
            </div>
          )}

          {/* Strengths & Weaknesses */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {content_strengths.length > 0 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '8px' }}>
                  <CheckCircle size={13} color="#10b981" />
                  <span style={{ fontSize: '0.68rem', color: '#10b981', fontWeight: 700, textTransform: 'uppercase' }}>Strengths</span>
                </div>
                {content_strengths.map((s, i) => (
                  <div key={i} style={{
                    padding: '6px 10px', marginBottom: '6px',
                    background: 'rgba(16,185,129,0.06)',
                    border: '1px solid rgba(16,185,129,0.12)',
                    borderRadius: '7px',
                    fontSize: '0.76rem', color: '#86efac',
                  }}>✅ {s}</div>
                ))}
              </div>
            )}
            {content_weaknesses.length > 0 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '8px' }}>
                  <AlertTriangle size={13} color="#fbbf24" />
                  <span style={{ fontSize: '0.68rem', color: '#fbbf24', fontWeight: 700, textTransform: 'uppercase' }}>Weaknesses</span>
                </div>
                {content_weaknesses.map((w, i) => (
                  <div key={i} style={{
                    padding: '6px 10px', marginBottom: '6px',
                    background: 'rgba(251,191,36,0.06)',
                    border: '1px solid rgba(251,191,36,0.12)',
                    borderRadius: '7px',
                    fontSize: '0.76rem', color: '#fde68a',
                  }}>⚠️ {w}</div>
                ))}
              </div>
            )}
          </div>

          {/* Current trend tip */}
          {current_trend_tip && (
            <div style={{
              padding: '12px 14px',
              background: 'rgba(168,85,247,0.07)',
              border: '1px solid rgba(168,85,247,0.2)',
              borderRadius: '10px',
              display: 'flex', gap: '10px', alignItems: 'flex-start',
            }}>
              <Lightbulb size={16} color="#a855f7" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontSize: '0.68rem', color: '#a855f7', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
                  Trend Tip for {platform}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#c4b5fd', lineHeight: 1.5 }}>
                  {current_trend_tip}
                </div>
              </div>
            </div>
          )}

          {/* Weight explanation */}
          <div style={{
            padding: '10px 14px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: '8px',
            fontSize: '0.72rem',
            color: '#334155',
            lineHeight: 1.6,
          }}>
            <span style={{ color: '#475569', fontWeight: 600 }}>Why these weights? </span>
            The ML model was trained on historical data. Platforms with bigger coverage (YouTube, LinkedIn) 
            trust ML more. Platforms with big algorithm changes (Twitter/X, TikTok) lean heavier on the LLM 
            which understands current 2025 trends.
          </div>
        </div>
      )}
    </div>
  );
}
