import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Zap, Brain, Rocket, TrendingUp, Eye, Share2, BarChart2, ChevronRight, Sparkles } from 'lucide-react';
import ParticleBackground from '../components/ParticleBackground';
import TrendBriefing from '../components/TrendBriefing';

const PLATFORMS = ['YouTube', 'TikTok', 'Instagram', 'Twitter', 'LinkedIn'];

const PLATFORM_STATS = {
  YouTube: { color: '#ef4444', emoji: '▶️', insight: 'Thumbnails with faces get 38% more CTR' },
  TikTok: { color: '#ec4899', emoji: '♪', insight: 'First 3 seconds decide 90% of watch time' },
  Instagram: { color: '#f97316', emoji: '📸', insight: 'Reels get 22% more interaction than photos' },
  Twitter: { color: '#06b6d4', emoji: '𝕏', insight: 'Threads with 5+ tweets go 4x more viral' },
  LinkedIn: { color: '#3b82f6', emoji: '💼', insight: 'Personal stories get 3x more engagement' },
};

const FEATURES = [
  { icon: Brain, color: '#a855f7', label: 'ML Virality Score', desc: '0–100 score with confidence %' },
  { icon: BarChart2, color: '#06b6d4', label: 'Viral DNA Radar', desc: '6-axis holographic analysis' },
  { icon: Zap, color: '#ec4899', label: 'A/B Title Tester', desc: 'ML picks the stronger hook' },
  { icon: TrendingUp, color: '#10b981', label: 'Best Time Predictor', desc: 'Optimal posting window per platform' },
  { icon: Share2, color: '#fbbf24', label: 'Hashtag Ranker', desc: 'Ranks by predicted reach impact' },
  { icon: Sparkles, color: '#f97316', label: 'AI Rewrite Engine', desc: 'Claude rewrites for max virality' },
];

export const Home = () => {
  const [activePlatform, setActivePlatform] = useState('Twitter');
  const [statCount, setStatCount] = useState({ posts: 0, accuracy: 0, creators: 0 });

  useEffect(() => {
    // Animate counter on mount
    const targets = { posts: 22000, accuracy: 86, creators: 4200 };
    const duration = 1800;
    const start = performance.now();

    const animate = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setStatCount({
        posts: Math.round(ease * targets.posts),
        accuracy: Math.round(ease * targets.accuracy),
        creators: Math.round(ease * targets.creators),
      });
      if (p < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, []);

  const platform = PLATFORM_STATS[activePlatform];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', position: 'relative', overflow: 'hidden' }}>
      <ParticleBackground score={65} />

      {/* ===== HERO SECTION ===== */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '80px 24px 40px',
        textAlign: 'center',
      }}>
        {/* Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(168, 85, 247, 0.1)',
          border: '1px solid rgba(168, 85, 247, 0.25)',
          borderRadius: '50px',
          padding: '6px 16px',
          marginBottom: '32px',
          fontSize: '0.8rem',
          color: '#a855f7',
          fontWeight: 600,
        }}>
          <span style={{ width: '6px', height: '6px', background: '#a855f7', borderRadius: '50%', animation: 'pulse 2s infinite' }} />
          Powered by XGBoost + Claude AI
        </div>

        {/* Headline */}
        <h1 style={{
          fontFamily: "'Orbitron', sans-serif",
          fontSize: 'clamp(2.5rem, 6vw, 5rem)',
          fontWeight: 900,
          lineHeight: 1.05,
          marginBottom: '24px',
          letterSpacing: '-0.02em',
        }}>
          <span style={{
            background: 'linear-gradient(135deg, #f1f5f9, #94a3b8)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>Will your content</span>
          <br />
          <span style={{
            background: 'linear-gradient(135deg, #a855f7, #ec4899, #f97316)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            display: 'inline-block',
            animation: 'pulse 3s ease-in-out infinite',
          }}>GO VIRAL? 🔥</span>
        </h1>

        <p style={{
          fontSize: 'clamp(1rem, 2vw, 1.25rem)',
          color: '#64748b',
          maxWidth: '600px',
          margin: '0 auto 40px',
          lineHeight: 1.6,
        }}>
          ML-powered virality prediction. Get your 0–100 score, Viral DNA analysis, 
          AI rewrites, and strategic insights — in under 10 seconds.
        </p>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '64px' }}>
          <Link to="/predict" style={{ textDecoration: 'none' }}>
            <button
              id="hero-predict-btn"
              style={{
                background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                border: 'none',
                borderRadius: '14px',
                padding: '16px 36px',
                color: 'white',
                fontWeight: 800,
                fontSize: '1.05rem',
                cursor: 'pointer',
                boxShadow: '0 0 40px rgba(168, 85, 247, 0.4)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.3s',
                fontFamily: 'Inter, sans-serif',
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <Zap size={20} fill="white" />
              Analyze My Post
              <ChevronRight size={18} />
            </button>
          </Link>

          <Link to="/tools" style={{ textDecoration: 'none' }}>
            <button
              id="hero-tools-btn"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(168,85,247,0.25)',
                borderRadius: '14px',
                padding: '16px 30px',
                color: '#94a3b8',
                fontWeight: 700,
                fontSize: '1rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s',
                fontFamily: 'Inter, sans-serif',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#a855f7'; e.currentTarget.style.color = '#a855f7'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(168,85,247,0.25)'; e.currentTarget.style.color = '#94a3b8'; }}
            >
              <Sparkles size={18} />
              View AI Tools
            </button>
          </Link>
        </div>

        {/* ===== STAT COUNTERS ===== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px',
          maxWidth: '700px',
          margin: '0 auto 80px',
        }}>
          {[
            { value: statCount.posts.toLocaleString() + '+', label: 'Training Samples' },
            { value: statCount.accuracy + '%', label: 'Model Accuracy' },
            { value: statCount.creators.toLocaleString() + '+', label: 'Creators Analyzed' },
          ].map(stat => (
            <div key={stat.label} className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: '1.8rem',
                fontWeight: 900,
                background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '4px',
              }}>{stat.value}</div>
              <div style={{ fontSize: '0.75rem', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* ===== PLATFORM SWITCHER ===== */}
        <div style={{ marginBottom: '64px' }}>
          <h2 style={{ color: '#94a3b8', fontSize: '1rem', marginBottom: '16px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
            Platform Intelligence
          </h2>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '20px' }}>
            {PLATFORMS.map(p => (
              <button
                key={p}
                onClick={() => setActivePlatform(p)}
                id={`platform-tab-${p.toLowerCase()}`}
                className={`platform-tab ${activePlatform === p ? 'active' : ''}`}
              >
                {PLATFORM_STATS[p]?.emoji} {p}
              </button>
            ))}
          </div>

          <div className="glass-card" style={{ maxWidth: '500px', margin: '0 auto', padding: '24px', textAlign: 'center', transition: 'all 0.4s ease' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>{platform.emoji}</div>
            <h3 style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: '8px' }}>{activePlatform} Insight</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>{platform.insight}</p>
            <Link to="/predict" style={{ textDecoration: 'none' }}>
              <button style={{
                marginTop: '16px',
                background: 'none',
                border: `1px solid ${platform.color}40`,
                borderRadius: '8px',
                padding: '8px 20px',
                color: platform.color,
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 600,
              }}>
                Analyze for {activePlatform} →
              </button>
            </Link>
          </div>
        </div>

        {/* ===== FEATURES GRID ===== */}
        <div style={{ marginBottom: '80px' }}>
          <h2 style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: '1.8rem',
            fontWeight: 800,
            color: '#f1f5f9',
            marginBottom: '12px',
          }}>Everything You Need</h2>
          <p style={{ color: '#475569', marginBottom: '40px' }}>17+ AI-powered features to maximize your content's viral potential</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {FEATURES.map(({ icon: Icon, color, label, desc }) => (
              <div key={label} className="glass-card" style={{ padding: '24px', textAlign: 'left', cursor: 'default' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: `${color}18`,
                  border: `1px solid ${color}30`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '16px',
                }}>
                  <Icon size={22} color={color} />
                </div>
                <h3 style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: '6px', fontSize: '0.95rem' }}>{label}</h3>
                <p style={{ color: '#475569', fontSize: '0.82rem' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ===== TREND BRIEFING ===== */}
        <div style={{ maxWidth: '600px', margin: '0 auto 60px' }}>
          <h2 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: '1.3rem', fontWeight: 700, color: '#f1f5f9', marginBottom: '20px' }}>
            Today's Trend Briefing
          </h2>
          <TrendBriefing platform={activePlatform} />
        </div>

        {/* ===== HOW IT WORKS ===== */}
        <div style={{ marginBottom: '60px' }}>
          <h2 style={{ fontFamily: "'Orbitron', sans-serif", fontSize: '1.5rem', fontWeight: 800, color: '#f1f5f9', marginBottom: '40px' }}>
            How It Works
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px' }}>
            {[
              { num: '01', icon: '✍️', title: 'Draft Your Content', desc: 'Enter your post details — platform, copy, time, and hashtags.' },
              { num: '02', icon: '🧠', title: 'ML Pattern Analysis', desc: 'XGBoost + NLP extracts sentiment, hooks, timing, and structural signals.' },
              { num: '03', icon: '🔬', title: 'SHAP Explainability', desc: 'See exactly which features drove your score up or down.' },
              { num: '04', icon: '🚀', title: 'AI-Powered Insights', desc: 'Claude provides strategic rewrites, hooks, and competitor analysis.' },
            ].map(step => (
              <div key={step.num} className="glass-card" style={{ padding: '28px', textAlign: 'center' }}>
                <div style={{ fontFamily: "'Orbitron', sans-serif", fontSize: '0.7rem', color: '#475569', marginBottom: '12px', letterSpacing: '0.1em' }}>STEP {step.num}</div>
                <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>{step.icon}</div>
                <h3 style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: '8px', fontSize: '0.95rem' }}>{step.title}</h3>
                <p style={{ color: '#475569', fontSize: '0.82rem', lineHeight: 1.6 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
