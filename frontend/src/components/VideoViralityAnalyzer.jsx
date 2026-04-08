import React, { useState } from 'react';
import axios from 'axios';
import {
  Play, Loader2, Zap, TrendingUp, BarChart2, Clock, Music2,
  Flame, Share2, MessageCircle, Target, Eye, Film
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const PLATFORMS = [
  { id: 'TikTok', color: '#ec4899', emoji: '♪' },
  { id: 'YouTube', color: '#ef4444', emoji: '▶️' },
  { id: 'Instagram', color: '#f97316', emoji: '📸' },
  { id: 'Twitter', color: '#06b6d4', emoji: '𝕏' },
  { id: 'LinkedIn', color: '#3b82f6', emoji: '💼' },
];

const CONTENT_TYPES = ['entertainment', 'education', 'tutorial', 'vlog', 'news', 'comedy', 'motivation', 'product-review'];
const PACING_OPTIONS = ['very fast cuts (<1 sec)', 'fast cuts (1-2 sec)', 'medium cuts (3-5 sec)', 'slow/cinematic', 'talking head'];

const ScoreBar = ({ score, color = '#a855f7', label }) => {
  const pct = Math.min(100, Math.max(0, score));
  return (
    <div style={{ marginBottom: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
        <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: '0.74rem', color, fontWeight: 800 }}>{score}/100</span>
      </div>
      <div style={{ height: '7px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${color}, ${color}90)`,
          borderRadius: '99px',
          transition: 'width 1s cubic-bezier(0.22, 1, 0.36, 1)',
          boxShadow: `0 0 8px ${color}60`,
        }} />
      </div>
    </div>
  );
};

const SignalCard = ({ icon: Icon, label, score, analysis, color }) => (
  <div style={{
    background: `${color}08`,
    border: `1px solid ${color}20`,
    borderRadius: '12px',
    padding: '14px',
    marginBottom: '10px',
  }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
        <Icon size={15} color={color} />
        <span style={{ fontSize: '0.74rem', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
      </div>
      <div style={{
        fontFamily: 'Orbitron, sans-serif',
        fontSize: '1.1rem',
        fontWeight: 900,
        color,
        background: `${color}15`,
        border: `1px solid ${color}30`,
        borderRadius: '8px',
        padding: '2px 10px',
      }}>{score}</div>
    </div>
    {analysis && (
      <p style={{ fontSize: '0.76rem', color: '#64748b', margin: 0, lineHeight: 1.5 }}>{analysis}</p>
    )}
  </div>
);

const VERDICT_STYLES = {
  'VIRAL': { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)', color: '#10b981', icon: '🔥' },
  'LIKELY VIRAL': { bg: 'rgba(168,85,247,0.12)', border: 'rgba(168,85,247,0.3)', color: '#a855f7', icon: '⚡' },
  'BORDERLINE': { bg: 'rgba(251,191,36,0.12)', border: 'rgba(251,191,36,0.3)', color: '#fbbf24', icon: '⚠️' },
  'UNLIKELY': { bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.3)', color: '#f97316', icon: '📉' },
  'FLOP': { bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', color: '#ef4444', icon: '💀' },
};

const VideoViralityAnalyzer = () => {
  const [platform, setPlatform] = useState('TikTok');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    title: '',
    platform: 'TikTok',
    duration_seconds: 60,
    content_type: 'entertainment',
    hook_description: '',
    pacing: 'fast cuts (1-2 sec)',
    audio_name: '',
    emotional_arc: '',
    ends_with_cta: false,
    trend_topic: '',
    thumbnail_desc: '',
  });

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const payload = { ...form, platform };
      const res = await axios.post(`${API_BASE}/analyze-video-virality`, payload);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to analyze. Check backend and GROQ_API_KEY.');
    } finally {
      setLoading(false);
    }
  };

  const cardStyle = {
    background: 'rgba(13,22,38,0.85)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(168,85,247,0.15)',
    borderRadius: '20px',
    padding: '28px',
    width: '100%',
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '10px',
    color: '#f1f5f9',
    fontSize: '0.84rem',
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'Inter, sans-serif',
  };

  const labelStyle = {
    display: 'block',
    color: '#64748b',
    fontSize: '0.72rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '6px',
  };

  const verdictStyle = result ? (VERDICT_STYLES[result.viral_verdict] || VERDICT_STYLES['BORDERLINE']) : null;

  return (
    <div style={cardStyle}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{
          fontFamily: 'Orbitron, sans-serif',
          fontSize: '1.3rem',
          fontWeight: 900,
          background: 'linear-gradient(135deg, #f1f5f9, #ef4444, #ec4899)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '6px',
        }}>
          🎥 Video Virality Predictor
        </h2>
        <p style={{ color: '#475569', fontSize: '0.82rem', margin: 0 }}>
          Describe your video — Groq LLaMA scores 10 viral signals and predicts reach.
        </p>
      </div>

      {/* Platform */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {PLATFORMS.map(p => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPlatform(p.id)}
            style={{
              padding: '7px 16px',
              borderRadius: '9px',
              cursor: 'pointer',
              border: `1px solid ${platform === p.id ? p.color : 'rgba(255,255,255,0.06)'}`,
              background: platform === p.id ? `${p.color}15` : 'rgba(255,255,255,0.02)',
              color: platform === p.id ? p.color : '#475569',
              fontSize: '0.78rem',
              fontWeight: 700,
              transition: 'all 0.2s',
            }}
          >
            {p.emoji} {p.id}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          {/* Title */}
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Video Title *</label>
            <input
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder={`e.g. "5 Things Nobody Tells You About Money 💸"`}
              required
              style={inputStyle}
            />
          </div>

          {/* Duration */}
          <div>
            <label style={labelStyle}>Duration (seconds)</label>
            <input
              type="number"
              value={form.duration_seconds}
              onChange={(e) => handleChange('duration_seconds', Number(e.target.value))}
              min="5"
              max="3600"
              style={inputStyle}
            />
          </div>

          {/* Content Type */}
          <div>
            <label style={labelStyle}>Content Type</label>
            <select value={form.content_type} onChange={(e) => handleChange('content_type', e.target.value)} style={inputStyle}>
              {CONTENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {/* Hook Description */}
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>🪝 Hook — First 3 Seconds Description</label>
            <input
              value={form.hook_description}
              onChange={(e) => handleChange('hook_description', e.target.value)}
              placeholder={`e.g. "Opens with shocking stat, bright text on screen: '90% of people don't know this'"`}
              style={inputStyle}
            />
            <p style={{ fontSize: '0.7rem', color: '#334155', marginTop: '4px', marginBottom: 0 }}>
              This is the most important field — hooks determine whether people watch past 3 seconds.
            </p>
          </div>

          {/* Pacing */}
          <div>
            <label style={labelStyle}>Edit Style / Pacing</label>
            <select value={form.pacing} onChange={(e) => handleChange('pacing', e.target.value)} style={inputStyle}>
              {PACING_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          {/* Audio */}
          <div>
            <label style={labelStyle}>🎵 Audio / Sound Name</label>
            <input
              value={form.audio_name}
              onChange={(e) => handleChange('audio_name', e.target.value)}
              placeholder="e.g. 'Espresso by Sabrina Carpenter' or 'original audio'"
              style={inputStyle}
            />
          </div>

          {/* Emotional Arc */}
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>🎭 Emotional Arc (describe the journey)</label>
            <input
              value={form.emotional_arc}
              onChange={(e) => handleChange('emotional_arc', e.target.value)}
              placeholder="e.g. 'curiosity → shock → validation → call-to-action'"
              style={inputStyle}
            />
          </div>

          {/* Trend Topic */}
          <div>
            <label style={labelStyle}>📈 Trend Topic / Niche</label>
            <input
              value={form.trend_topic}
              onChange={(e) => handleChange('trend_topic', e.target.value)}
              placeholder="e.g. 'personal finance, gen-z money mindset'"
              style={inputStyle}
            />
          </div>

          {/* Thumbnail */}
          <div>
            <label style={labelStyle}>🖼️ Thumbnail Description</label>
            <input
              value={form.thumbnail_desc}
              onChange={(e) => handleChange('thumbnail_desc', e.target.value)}
              placeholder="e.g. 'shocked face + bright text overlay'"
              style={inputStyle}
            />
          </div>

          {/* Ends with CTA */}
          <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              onClick={() => handleChange('ends_with_cta', !form.ends_with_cta)}
              style={{
                width: '44px',
                height: '24px',
                borderRadius: '99px',
                border: 'none',
                cursor: 'pointer',
                background: form.ends_with_cta ? 'linear-gradient(135deg, #a855f7, #ec4899)' : 'rgba(255,255,255,0.1)',
                position: 'relative',
                transition: 'all 0.3s',
                flexShrink: 0,
              }}
            >
              <div style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                background: 'white',
                position: 'absolute',
                top: '3px',
                left: form.ends_with_cta ? '23px' : '3px',
                transition: 'left 0.3s',
              }} />
            </button>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#94a3b8' }}>
                Ends with question or controversy
              </div>
              <div style={{ fontSize: '0.7rem', color: '#334155' }}>
                Videos that provoke debate or end with a question drive more comments (+comment bait score)
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !form.title}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: '12px',
            border: 'none',
            background: loading || !form.title ? 'rgba(168,85,247,0.3)' : 'linear-gradient(135deg, #a855f7, #ec4899)',
            color: 'white',
            fontSize: '1rem',
            fontWeight: 800,
            cursor: loading || !form.title ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: loading || !form.title ? 'none' : '0 0 30px rgba(168,85,247,0.4)',
            transition: 'all 0.3s',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {loading ? <><Loader2 size={20} /> Predicting Virality...</> : <><Zap size={20} fill="white" /> Predict Video Virality</>}
        </button>
      </form>

      {error && (
        <div style={{
          marginTop: '20px',
          padding: '14px',
          background: 'rgba(239,68,68,0.06)',
          border: '1px solid rgba(239,68,68,0.2)',
          borderRadius: '12px',
          color: '#f87171',
          fontSize: '0.82rem',
        }}>
          ⚠️ {error}
        </div>
      )}

      {result && (
        <div style={{ marginTop: '28px', animation: 'fadeIn 0.5s ease-out' }}>
          {/* Verdict Banner */}
          <div style={{
            background: verdictStyle.bg,
            border: `1px solid ${verdictStyle.border}`,
            borderRadius: '16px',
            padding: '24px',
            textAlign: 'center',
            marginBottom: '20px',
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{verdictStyle.icon}</div>
            <div style={{
              fontFamily: 'Orbitron, sans-serif',
              fontSize: 'clamp(1.3rem, 4vw, 2rem)',
              fontWeight: 900,
              color: verdictStyle.color,
              marginBottom: '8px',
            }}>
              {result.viral_verdict}
            </div>
            <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '2.5rem', fontWeight: 900, color: verdictStyle.color }}>
              {result.overall_virality_score}<span style={{ fontSize: '1rem', opacity: 0.6 }}>/100</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '14px', flexWrap: 'wrap' }}>
              {[
                { label: 'Predicted Reach', val: result.predicted_reach },
                { label: 'Retention', val: result.retention_estimate },
                { label: 'Peaks', val: result.peak_performance_window },
              ].map(item => (
                <div key={item.label} style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 800, color: verdictStyle.color, fontSize: '0.95rem' }}>{item.val}</div>
                  <div style={{ fontSize: '0.65rem', color: '#475569', textTransform: 'uppercase' }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Score Bars Overview */}
          <div style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '14px',
            padding: '20px',
            marginBottom: '16px',
          }}>
            <div style={{ fontSize: '0.72rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '0.08em' }}>
              🔬 10-Signal Breakdown
            </div>
            <ScoreBar score={result.hook_strength_score} color="#a855f7" label="🪝 Hook Strength (0-3 sec)" />
            <ScoreBar score={result.title_ctr_score} color="#ec4899" label="📊 Title Click-Through Rate" />
            <ScoreBar score={result.thumbnail_score} color="#ef4444" label="🖼️ Thumbnail Score" />
            <ScoreBar score={result.pacing_score} color="#06b6d4" label="⚡ Pacing Score" />
            <ScoreBar score={result.audio_trend_score} color="#10b981" label="🎵 Audio Trend Match" />
            <ScoreBar score={result.emotional_arc_score} color="#fbbf24" label="🎭 Emotional Arc" />
            <ScoreBar score={result.comment_bait_score} color="#f97316" label="💬 Comment Bait Score" />
            <ScoreBar score={result.share_trigger_score} color="#a855f7" label="🔗 Share Trigger Score" />
            <ScoreBar score={result.trend_alignment_score} color="#10b981" label="📈 Trend Alignment" />
            <ScoreBar score={result.platform_algorithm_fit} color="#3b82f6" label={`🤖 ${platform} Algorithm Fit`} />
          </div>

          {/* Detailed Signal Insights */}
          <SignalCard icon={Eye} label="Hook Analysis" score={result.hook_strength_score} analysis={result.hook_analysis} color="#a855f7" />
          <SignalCard icon={BarChart2} label="Title CTR" score={result.title_ctr_score} analysis={result.title_ctr_analysis} color="#ec4899" />
          <SignalCard icon={Clock} label="Pacing" score={result.pacing_score} analysis={result.pacing_analysis} color="#06b6d4" />
          <SignalCard icon={Music2} label="Audio Trend" score={result.audio_trend_score} analysis={result.audio_analysis} color="#10b981" />
          <SignalCard icon={Film} label="Emotional Arc" score={result.emotional_arc_score} analysis={result.emotional_arc_analysis} color="#fbbf24" />
          <SignalCard icon={Share2} label="Share Trigger" score={result.share_trigger_score} analysis={result.share_trigger_reason} color="#f97316" />
          <SignalCard icon={TrendingUp} label="Trend Alignment" score={result.trend_alignment_score} analysis={result.trend_analysis} color="#3b82f6" />

          {/* Retention */}
          <div style={{
            background: 'rgba(239,68,68,0.06)',
            border: '1px solid rgba(239,68,68,0.15)',
            borderRadius: '12px',
            padding: '14px',
            marginBottom: '10px',
          }}>
            <div style={{ fontSize: '0.72rem', color: '#ef4444', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
              📉 Retention Estimate
            </div>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.4rem', fontWeight: 900, color: '#ef4444' }}>{result.retention_estimate}</div>
                <div style={{ fontSize: '0.68rem', color: '#475569' }}>Complete views</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#f87171', fontWeight: 600 }}>{result.retention_drop_point}</div>
                <div style={{ fontSize: '0.68rem', color: '#475569' }}>Expected drop-off</div>
              </div>
            </div>
          </div>

          {/* What's Missing */}
          <div style={{
            background: 'rgba(251,191,36,0.06)',
            border: '1px solid rgba(251,191,36,0.2)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '14px',
          }}>
            <div style={{ fontSize: '0.72rem', color: '#fbbf24', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>
              💡 Viral Formula Missing
            </div>
            <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>{result.viral_formula_missing}</p>
          </div>

          {/* Top Improvements */}
          <div style={{
            background: 'rgba(16,185,129,0.05)',
            border: '1px solid rgba(16,185,129,0.15)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '14px',
          }}>
            <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>
              ✅ Top Improvements
            </div>
            {result.top_improvements?.map((tip, i) => (
              <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <span style={{ color: '#10b981', fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{tip}</span>
              </div>
            ))}
          </div>

          {/* Similar Viral Pattern */}
          {result.similar_viral_pattern && (
            <div style={{
              background: 'rgba(168,85,247,0.05)',
              border: '1px solid rgba(168,85,247,0.12)',
              borderRadius: '12px',
              padding: '14px',
            }}>
              <div style={{ fontSize: '0.72rem', color: '#a855f7', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                🎬 Resembles
              </div>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>{result.similar_viral_pattern}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoViralityAnalyzer;
