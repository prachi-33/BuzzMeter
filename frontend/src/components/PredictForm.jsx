import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { PredictContext } from '../context/PredictContext';
import { ChevronRight, ChevronLeft, Loader2, Zap, Play, Camera, Globe, Briefcase, Hash } from 'lucide-react';
import { ImageAnalyzer } from './ImageAnalyzer';
import ParticleBackground from './ParticleBackground';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const PLATFORMS = [
  { id: 'Twitter', label: 'Twitter / X', emoji: '𝕏', color: '#06b6d4' },
  { id: 'Instagram', label: 'Instagram', emoji: '📸', color: '#f97316' },
  { id: 'YouTube', label: 'YouTube', emoji: '▶️', color: '#ef4444' },
  { id: 'TikTok', label: 'TikTok', emoji: '♪', color: '#ec4899' },
  { id: 'LinkedIn', label: 'LinkedIn', emoji: '💼', color: '#3b82f6' },
  { id: 'Reddit', label: 'Reddit', emoji: '🤖', color: '#f97316' },
];

const CONTENT_TYPES = [
  { id: 'text', emoji: '📝', label: 'Text' },
  { id: 'image', emoji: '🖼️', label: 'Image' },
  { id: 'video', emoji: '🎬', label: 'Video' },
  { id: 'link', emoji: '🔗', label: 'Link' },
];

export const PredictForm = () => {
  const { formData, setFormData, setPredictionData, setSuggestionsData, setHeatmapData, setHybridData } = useContext(PredictContext);
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [liveSentiment, setLiveSentiment] = useState({ sentiment: 'Neutral 😐', score: 0 });

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
  };

  // Live sentiment analysis with debounce
  React.useEffect(() => {
    if (formData.post_text.length < 3) {
      setLiveSentiment({ sentiment: 'Neutral 😐', score: 0 });
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await axios.post(`${API_BASE}/analyze-text`, formData);
        setLiveSentiment({ sentiment: res.data.sentiment, score: res.data.sentiment_score });
      } catch {}
    }, 600);
    return () => clearTimeout(timer);
  }, [formData.post_text]);

  const nextStep = () => setStep(s => Math.min(3, s + 1));
  const prevStep = () => setStep(s => Math.max(1, s - 1));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step !== 3) return nextStep();

    setLoading(true);
    setError(null);

    // ── DEBUG: log what we're sending ────────────────────────────────
    console.group('🚀 VIRAL PREDICTOR — Submitting prediction');
    console.log('📤 Payload being sent:', JSON.stringify(formData, null, 2));
    console.log('🌐 API Base URL:', API_BASE);
    console.groupEnd();
    // ─────────────────────────────────────────────────────────────────

    try {
      const api = axios.create({ baseURL: API_BASE, timeout: 20000 });

      console.log('⏳ Firing 4 parallel requests: /predict  /suggest  /heatmap  /predict-hybrid');

      const [predRes, sugRes, heatRes, hybridRes] = await Promise.all([
        api.post('/predict', formData).then(r => {
          console.log('✅ /predict response:', r.data);
          return r;
        }),
        api.post('/suggest', formData).then(r => {
          console.log('✅ /suggest response:', r.data);
          return r;
        }),
        api.post('/heatmap', formData).then(r => {
          console.log('✅ /heatmap response (truncated):', { absolute_peak: r.data.absolute_peak });
          return r;
        }),
        // 4th: hybrid score — fires in parallel, won't block the others
        api.post('/predict-hybrid', {
          post_text: formData.post_text,
          platform: formData.platform,
          ml_score: 50, // placeholder; real ml_score patched below after /predict resolves
        }).catch(() => null),  // graceful fallback if Groq rate-limited
      ]);

      const mlScore = predRes.data.virality_score;
      // Patch the hybrid score with the real ML score if the initial call used placeholder
      const hybridPayload = hybridRes?.data ?? null;
      if (hybridPayload && hybridPayload.ml_score === 50 && mlScore !== 50) {
        // Recalculate final_score client-side with correct ml_score
        const mlW = hybridPayload.ml_weight ?? 0.5;
        const llmW = hybridPayload.llm_weight ?? 0.5;
        hybridPayload.ml_score = mlScore;
        hybridPayload.final_score = Math.round(
          Math.min(100, Math.max(0, mlScore * mlW + hybridPayload.llm_score * llmW))
        );
      }

      console.log('🎯 Virality Score:', predRes.data.virality_score, '/ 100');
      console.log('🏳️ Viral Flag:', predRes.data.viral_flag);
      console.log('🔍 SHAP Features:', predRes.data.shap_features);
      console.log('🧬 Hybrid Score:', hybridPayload?.final_score ?? 'n/a');

      setPredictionData(predRes.data);
      setSuggestionsData(sugRes.data.suggestions);
      setHeatmapData(heatRes.data);
      setHybridData(hybridPayload);
      navigate('/result');
    } catch (err) {
      console.group('❌ PREDICTION ERROR');
      console.error('Error object:', err);
      console.error('Response status:', err?.response?.status);
      console.error('Response data:', err?.response?.data);
      console.error('Request config:', err?.config);
      console.groupEnd();
      setError('Failed to communicate with our AI engine. Ensure the backend is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const STEPS = ['Platform', 'Content', 'Audience'];

  const cardStyle = {
    background: 'rgba(13, 22, 38, 0.85)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(168, 85, 247, 0.15)',
    borderRadius: '20px',
    padding: '36px',
    width: '100%',
    maxWidth: '580px',
    boxShadow: '0 0 60px rgba(168, 85, 247, 0.08)',
  };

  const labelStyle = {
    display: 'block',
    color: '#94a3b8',
    fontWeight: 600,
    fontSize: '0.82rem',
    marginBottom: '10px',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  };

  return (
    <div style={cardStyle}>
      {/* Step Progress */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '36px', gap: '0' }}>
        {STEPS.map((name, idx) => {
          const i = idx + 1;
          const isActive = step === i;
          const isDone = step > i;
          return (
            <React.Fragment key={name}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  fontFamily: 'Orbitron, sans-serif',
                  background: isDone ? 'linear-gradient(135deg, #10b981, #06b6d4)' : isActive ? 'linear-gradient(135deg, #a855f7, #ec4899)' : 'rgba(255,255,255,0.05)',
                  color: isDone || isActive ? 'white' : '#475569',
                  border: isActive ? '2px solid #a855f7' : isDone ? '2px solid #10b981' : '2px solid rgba(255,255,255,0.06)',
                  boxShadow: isActive ? 'var(--glow-purple)' : 'none',
                  transition: 'all 0.3s',
                }}>
                  {isDone ? '✓' : i}
                </div>
                <span style={{
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  color: isActive ? '#a855f7' : isDone ? '#10b981' : '#334155',
                  letterSpacing: '0.05em',
                }}>
                  {name}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div style={{
                  flex: 1,
                  height: '2px',
                  background: isDone ? 'linear-gradient(90deg, #10b981, #a855f7)' : 'rgba(255,255,255,0.05)',
                  margin: '0 12px',
                  marginBottom: '22px',
                  transition: 'all 0.5s',
                }} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.08)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          borderRadius: '10px',
          padding: '12px 16px',
          marginBottom: '20px',
          color: '#fca5a5',
          fontSize: '0.84rem',
          lineHeight: 1.5,
        }}>
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

        {/* ===== STEP 1: PLATFORM ===== */}
        {step === 1 && (
          <div style={{ animation: 'slide-in-right 0.35s ease-out' }}>
            <div style={{ marginBottom: '24px' }}>
              <label style={labelStyle}>Target Platform</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                {PLATFORMS.map(p => (
                  <label
                    key={p.id}
                    style={{
                      cursor: 'pointer',
                      border: `2px solid ${formData.platform === p.id ? p.color : 'rgba(255,255,255,0.06)'}`,
                      borderRadius: '12px',
                      padding: '12px 10px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      background: formData.platform === p.id ? `${p.color}15` : 'rgba(255,255,255,0.03)',
                      transition: 'all 0.25s',
                      boxShadow: formData.platform === p.id ? `0 0 15px ${p.color}30` : 'none',
                    }}
                  >
                    <input type="radio" name="platform" value={p.id} checked={formData.platform === p.id} onChange={handleChange} style={{ display: 'none' }} />
                    <span style={{ fontSize: '1.5rem' }}>{p.emoji}</span>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: formData.platform === p.id ? p.color : '#475569' }}>{p.id}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label style={labelStyle}>Content Type</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                {CONTENT_TYPES.map(type => (
                  <label
                    key={type.id}
                    style={{
                      cursor: 'pointer',
                      border: `2px solid ${formData.content_type === type.id ? '#a855f7' : 'rgba(255,255,255,0.06)'}`,
                      borderRadius: '12px',
                      padding: '14px 8px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      background: formData.content_type === type.id ? 'rgba(168,85,247,0.12)' : 'rgba(255,255,255,0.03)',
                      transition: 'all 0.25s',
                    }}
                  >
                    <input type="radio" name="content_type" value={type.id} checked={formData.content_type === type.id} onChange={handleChange} style={{ display: 'none' }} />
                    <span style={{ fontSize: '1.4rem' }}>{type.emoji}</span>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: formData.content_type === type.id ? '#a855f7' : '#475569' }}>{type.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===== STEP 2: CONTENT ===== */}
        {step === 2 && (
          <div style={{ animation: 'slide-in-right 0.35s ease-out' }}>
            <label style={labelStyle}>
              Post Copy / Transcript
              <span style={{ float: 'right', color: '#334155', textTransform: 'none', fontSize: '0.75rem' }}>
                {formData.post_text.length} chars
              </span>
            </label>
            <textarea
              name="post_text"
              value={formData.post_text}
              onChange={handleChange}
              placeholder="Write your post here... Remember those #hashtags!"
              required
              className="neon-input"
              style={{
                width: '100%',
                height: '150px',
                padding: '14px',
                fontSize: '0.88rem',
                resize: 'none',
                lineHeight: 1.6,
                fontFamily: 'Inter, sans-serif',
              }}
            />

            {/* Live NLP Analysis */}
            <div style={{
              marginTop: '10px',
              padding: '12px 16px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#475569', fontWeight: 600, marginBottom: '4px', textTransform: 'uppercase' }}>Live NLP Analysis</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{
                    padding: '3px 10px',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    background: liveSentiment.score > 0.2 ? 'rgba(16,185,129,0.15)' : liveSentiment.score < -0.2 ? 'rgba(239,68,68,0.15)' : 'rgba(251,191,36,0.15)',
                    color: liveSentiment.score > 0.2 ? '#10b981' : liveSentiment.score < -0.2 ? '#ef4444' : '#fbbf24',
                  }}>{liveSentiment.sentiment}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '20px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.1rem', fontWeight: 800, color: '#a855f7' }}>
                    {formData.post_text.split('#').length - 1}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: '#475569' }}>#Tags</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.1rem', fontWeight: 800, color: '#06b6d4' }}>
                    {formData.post_text ? formData.post_text.trim().split(/\s+/).filter(Boolean).length : 0}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: '#475569' }}>Words</div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '16px' }}>
              <ImageAnalyzer
                onImageProcessed={(features, insights) => setFormData(prev => ({
                  ...prev,
                  image_features: features,
                  image_insights: insights,
                }))}
              />
            </div>
          </div>
        )}

        {/* ===== STEP 3: AUDIENCE ===== */}
        {step === 3 && (
          <div style={{ animation: 'slide-in-right 0.35s ease-out', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Posting Hour</label>
                <select
                  name="post_hour"
                  value={formData.post_hour}
                  onChange={handleChange}
                  className="neon-input"
                  style={{ width: '100%', padding: '12px 14px', fontSize: '0.9rem' }}
                >
                  {[...Array(24)].map((_, i) => (
                    <option key={i} value={i}>
                      {i === 0 ? 'Midnight' : i < 12 ? `${i}:00 AM` : i === 12 ? 'Noon' : `${i - 12}:00 PM`}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Day of Week</label>
                <select
                  name="post_day"
                  value={formData.post_day}
                  onChange={handleChange}
                  className="neon-input"
                  style={{ width: '100%', padding: '12px 14px', fontSize: '0.9rem' }}
                >
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, i) => (
                    <option key={i} value={i}>{day}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Follower Count</label>
              <input
                type="number"
                name="follower_count"
                value={formData.follower_count}
                onChange={handleChange}
                min="0"
                required
                className="neon-input"
                style={{ width: '100%', padding: '12px 14px', fontSize: '0.9rem' }}
              />
              <p style={{ marginTop: '6px', fontSize: '0.75rem', color: '#334155' }}>
                Your current follower count helps calibrate network amplification effects.
              </p>
            </div>

            {/* Summary preview */}
            <div style={{
              padding: '16px',
              background: 'rgba(168,85,247,0.06)',
              border: '1px solid rgba(168,85,247,0.12)',
              borderRadius: '12px',
            }}>
              <div style={{ fontSize: '0.72rem', color: '#475569', fontWeight: 600, marginBottom: '10px', textTransform: 'uppercase' }}>Prediction Summary</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {[
                  { label: 'Platform', value: formData.platform },
                  { label: 'Type', value: formData.content_type },
                  { label: 'Followers', value: formData.follower_count.toLocaleString() },
                ].map(item => (
                  <div key={item.label} style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 700, color: '#a855f7', fontSize: '0.9rem' }}>{item.value}</div>
                    <div style={{ fontSize: '0.65rem', color: '#475569' }}>{item.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===== NAVIGATION BUTTONS ===== */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 1 || loading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 20px',
              background: 'none',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px',
              color: step === 1 ? 'transparent' : '#64748b',
              cursor: step === 1 ? 'default' : 'pointer',
              fontWeight: 600,
              fontSize: '0.875rem',
              pointerEvents: step === 1 ? 'none' : 'auto',
              transition: 'all 0.2s',
            }}
          >
            <ChevronLeft size={18} /> Back
          </button>

          <button
            id="predict-submit-btn"
            type="submit"
            disabled={loading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 28px',
              background: loading ? 'rgba(168,85,247,0.4)' : 'linear-gradient(135deg, #a855f7, #ec4899)',
              border: 'none',
              borderRadius: '12px',
              color: 'white',
              fontWeight: 800,
              fontSize: '0.95rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              boxShadow: loading ? 'none' : 'var(--glow-purple)',
              transition: 'all 0.3s',
              fontFamily: 'Inter, sans-serif',
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            {loading ? (
              <><Loader2 size={18} className="animate-spin" /> Analyzing ML Features...</>
            ) : step === 3 ? (
              <><Zap size={18} fill="white" /> Predict Virality</>
            ) : (
              <>Next Step <ChevronRight size={18} /></>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
