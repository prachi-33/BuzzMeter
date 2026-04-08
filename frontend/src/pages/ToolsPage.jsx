import React, { useState } from 'react';
import { useContext } from 'react';
import { PredictContext } from '../context/PredictContext';
import ParticleBackground from '../components/ParticleBackground';
import ABTitleTester from '../components/ABTitleTester';
import HashtagPowerRanker from '../components/HashtagPowerRanker';
import HookGenerator from '../components/HookGenerator';
import AutoRewriteEngine from '../components/AutoRewriteEngine';
import CompetitorAnalysisBot from '../components/CompetitorAnalysisBot';
import TrendBriefing from '../components/TrendBriefing';
import ContentDecayEstimator from '../components/ContentDecayEstimator';
import PredictionHistoryTimeline from '../components/PredictionHistoryTimeline';
import { ImageAnalysisHub } from '../components/ImageAnalysisHub';
import VideoViralityAnalyzer from '../components/VideoViralityAnalyzer';
import {
  Zap, Hash, Anchor, Wand2, Search, RadioTower,
  Clock, History, Image, Video, Sparkles, ChevronRight
} from 'lucide-react';

const CATEGORIES = [
  { id: 'all', label: 'All Tools' },
  { id: 'visual', label: '🖼️ Visual AI' },
  { id: 'text', label: '✍️ Text Tools' },
  { id: 'analytics', label: '📊 Analytics' },
];

const TOOLS = [
  {
    id: 'image', label: 'Image Analysis', icon: Image, color: '#a855f7',
    desc: 'Upload your image post — Groq Vision scores 16 viral signals including color psychology, face emotion, clutter, meme potential and generates captions.',
    badge: 'NEW', category: 'visual', emoji: '🖼️',
  },
  {
    id: 'video', label: 'Video Virality', icon: Video, color: '#ef4444',
    desc: 'Describe your video and get scored on 10 signals: hook strength, retention curve, audio trend, pacing, share trigger and more.',
    badge: 'NEW', category: 'visual', emoji: '🎥',
  },
  {
    id: 'hooks', label: 'Hook Generator', icon: Anchor, color: '#06b6d4',
    desc: 'Generate 5 viral opening lines optimized for your platform. The first sentence determines 80% of scroll-stop rate.',
    category: 'text', emoji: '🪝',
  },
  {
    id: 'rewrite', label: 'Auto Rewrite', icon: Wand2, color: '#ec4899',
    desc: 'Claude AI rewrites your content for maximum virality — adjusting tone, length, and structure for your platform.',
    category: 'text', emoji: '✨',
  },
  {
    id: 'ab', label: 'A/B Title Tester', icon: Zap, color: '#fbbf24',
    desc: 'Enter two title variants — ML scoring picks the winner and explains why, with predicted CTR difference.',
    category: 'text', emoji: '⚔️',
  },
  {
    id: 'hashtags', label: 'Hashtag Ranker', icon: Hash, color: '#10b981',
    desc: 'Rank any hashtag list by reach and relevance. Discovers hidden high-engagement tags your competitors missed.',
    category: 'text', emoji: '#️⃣',
  },
  {
    id: 'competitor', label: 'Competitor Bot', icon: Search, color: '#f97316',
    desc: 'Analyze what your top competitors are posting and identify content gaps you can exploit.',
    category: 'analytics', emoji: '🔍',
  },
  {
    id: 'trends', label: 'Trend Briefing', icon: RadioTower, color: '#3b82f6',
    desc: 'Daily briefing of trending topics, formats, and sounds across all major platforms.',
    category: 'analytics', emoji: '📡',
  },
  {
    id: 'decay', label: 'Decay Estimator', icon: Clock, color: '#94a3b8',
    desc: 'Predicts your content lifecycle — when reach will peak, plateau, and die. Plan reposts accordingly.',
    category: 'analytics', emoji: '⏳',
  },
  {
    id: 'history', label: 'History', icon: History, color: '#64748b',
    desc: 'A timeline of all your past predictions with scores and platform breakdown.',
    category: 'analytics', emoji: '📋',
  },
];

const PLATFORMS = ['Twitter', 'TikTok', 'Instagram', 'YouTube', 'LinkedIn'];

const ToolsPage = () => {
  const [activeTool, setActiveTool] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [activePlatform, setActivePlatform] = useState('Twitter');
  const { formData, predictionData } = useContext(PredictContext);

  const filtered = activeCategory === 'all' ? TOOLS : TOOLS.filter(t => t.category === activeCategory);

  const dummyFormData = {
    platform: activePlatform,
    content_type: formData?.content_type || 'text',
    post_text: formData?.post_text || '',
    post_hour: formData?.post_hour || 12,
    post_day: formData?.post_day || 0,
    follower_count: formData?.follower_count || 1000,
  };

  const renderTool = (id) => {
    const f = { ...dummyFormData };
    switch (id) {
      case 'image':    return <ImageAnalysisHub />;
      case 'video':    return <VideoViralityAnalyzer />;
      case 'hooks':    return <HookGenerator originalText={f.post_text} platform={activePlatform} />;
      case 'rewrite':  return <AutoRewriteEngine originalText={f.post_text} platform={activePlatform} score={predictionData?.virality_score || 50} />;
      case 'ab':       return <ABTitleTester platform={activePlatform} formData={f} />;
      case 'hashtags': return <HashtagPowerRanker formData={f} />;
      case 'competitor': return <CompetitorAnalysisBot platform={activePlatform} />;
      case 'trends':   return <TrendBriefing platform={activePlatform} />;
      case 'decay':    return <ContentDecayEstimator platform={activePlatform} contentType={f.content_type} score={predictionData?.virality_score || 60} />;
      case 'history':  return <PredictionHistoryTimeline newEntry={null} />;
      default:         return null;
    }
  };

  const activeMeta = TOOLS.find(t => t.id === activeTool);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', position: 'relative', overflowX: 'hidden' }}>
      <ParticleBackground score={60} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '1280px', margin: '0 auto', padding: '80px 24px 80px' }}>

        {/* ===== HERO HEADER ===== */}
        <div style={{ textAlign: 'center', marginBottom: '52px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '6px 16px', borderRadius: '99px',
            background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.25)',
            marginBottom: '20px',
          }}>
            <Sparkles size={13} color="#a855f7" />
            <span style={{ fontSize: '0.75rem', color: '#a855f7', fontWeight: 700 }}>10 AI-Powered Tools</span>
          </div>
          <h1 style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 'clamp(2rem, 5vw, 3.4rem)',
            fontWeight: 900,
            background: 'linear-gradient(135deg, #f1f5f9 0%, #a855f7 50%, #ec4899 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            lineHeight: 1.1,
            marginBottom: '16px',
          }}>
            Content Virality Toolkit
          </h1>
          <p style={{ color: '#64748b', fontSize: '1.05rem', maxWidth: '560px', margin: '0 auto', lineHeight: 1.7 }}>
            Image analysis, video prediction, hook generation, and more — all powered by Groq AI.
          </p>
        </div>

        {/* ===== CATEGORY FILTER TABS ===== */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '36px', flexWrap: 'wrap' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              style={{
                padding: '9px 22px',
                borderRadius: '99px',
                cursor: 'pointer',
                border: `1px solid ${activeCategory === cat.id ? 'rgba(168,85,247,0.5)' : 'rgba(255,255,255,0.07)'}`,
                background: activeCategory === cat.id
                  ? 'linear-gradient(135deg, rgba(168,85,247,0.2), rgba(236,72,153,0.1))'
                  : 'rgba(255,255,255,0.02)',
                color: activeCategory === cat.id ? '#a855f7' : '#475569',
                fontSize: '0.82rem',
                fontWeight: 700,
                transition: 'all 0.25s',
                boxShadow: activeCategory === cat.id ? '0 0 15px rgba(168,85,247,0.15)' : 'none',
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* ===== TOOL CARD GRID ===== */}
        {!activeTool && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '16px',
            marginBottom: '40px',
          }}>
            {filtered.map(tool => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  id={`tool-btn-${tool.id}`}
                  onClick={() => setActiveTool(tool.id)}
                  style={{
                    background: 'rgba(13,22,38,0.8)',
                    backdropFilter: 'blur(16px)',
                    border: `1px solid ${tool.color}22`,
                    borderRadius: '18px',
                    padding: '24px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.borderColor = `${tool.color}55`;
                    e.currentTarget.style.boxShadow = `0 16px 40px ${tool.color}18, 0 0 0 1px ${tool.color}20`;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = `${tool.color}22`;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {/* Subtle gradient blob */}
                  <div style={{
                    position: 'absolute', top: '-30px', right: '-30px',
                    width: '100px', height: '100px', borderRadius: '50%',
                    background: `radial-gradient(circle, ${tool.color}18, transparent 70%)`,
                    pointerEvents: 'none',
                  }} />

                  {/* Badge */}
                  {tool.badge && (
                    <div style={{
                      position: 'absolute', top: '14px', right: '14px',
                      padding: '3px 8px', borderRadius: '6px',
                      background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                      fontSize: '0.6rem', fontWeight: 800, color: 'white', letterSpacing: '0.06em',
                    }}>
                      {tool.badge}
                    </div>
                  )}

                  {/* Icon */}
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '13px',
                    background: `${tool.color}15`,
                    border: `1px solid ${tool.color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: '16px',
                    fontSize: '1.5rem',
                  }}>
                    {tool.emoji}
                  </div>

                  {/* Title */}
                  <div style={{
                    fontSize: '1rem', fontWeight: 800, color: '#f1f5f9',
                    marginBottom: '8px',
                    fontFamily: 'Inter, sans-serif',
                  }}>
                    {tool.label}
                  </div>

                  {/* Description */}
                  <div style={{
                    fontSize: '0.78rem', color: '#475569', lineHeight: 1.65,
                    flex: 1, marginBottom: '20px',
                  }}>
                    {tool.desc}
                  </div>

                  {/* CTA */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    fontSize: '0.78rem', fontWeight: 700, color: tool.color,
                  }}>
                    Open Tool <ChevronRight size={14} />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* ===== ACTIVE TOOL PANEL ===== */}
        {activeTool && (
          <div style={{ animation: 'fade-up 0.35s ease-out' }}>
            {/* Breadcrumb nav */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setActiveTool(null)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  padding: '8px 16px', borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.07)',
                  background: 'rgba(255,255,255,0.03)',
                  color: '#64748b', fontSize: '0.8rem', fontWeight: 600,
                  cursor: 'pointer', transition: 'all 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.color = '#94a3b8'}
                onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
              >
                ← All Tools
              </button>

              <div style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '8px 16px', borderRadius: '10px',
                background: `${activeMeta?.color}10`,
                border: `1px solid ${activeMeta?.color}30`,
              }}>
                <span style={{ fontSize: '1rem' }}>{activeMeta?.emoji}</span>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: activeMeta?.color }}>{activeMeta?.label}</span>
              </div>

              {/* Platform selector for text tools */}
              {!['image', 'video', 'history'].includes(activeTool) && (
                <div style={{ display: 'flex', gap: '6px', marginLeft: 'auto', flexWrap: 'wrap' }}>
                  {PLATFORMS.map(p => (
                    <button
                      key={p}
                      onClick={() => setActivePlatform(p)}
                      style={{
                        padding: '7px 14px', borderRadius: '8px',
                        cursor: 'pointer',
                        border: `1px solid ${activePlatform === p ? '#a855f7' : 'rgba(255,255,255,0.06)'}`,
                        background: activePlatform === p ? 'rgba(168,85,247,0.12)' : 'rgba(255,255,255,0.02)',
                        color: activePlatform === p ? '#a855f7' : '#475569',
                        fontSize: '0.75rem', fontWeight: 700,
                        transition: 'all 0.2s',
                      }}
                    >{p}</button>
                  ))}
                </div>
              )}
            </div>

            {/* No post text nudge for text tools */}
            {!formData?.post_text && ['hooks', 'rewrite', 'ab', 'hashtags'].includes(activeTool) && (
              <div style={{
                padding: '14px 18px',
                background: 'rgba(251,191,36,0.05)',
                border: '1px solid rgba(251,191,36,0.15)',
                borderRadius: '12px',
                marginBottom: '16px',
                fontSize: '0.82rem', color: '#fbbf24',
              }}>
                💡 <strong>Tip:</strong> First <a href="/predict" style={{ color: '#a855f7' }}>run a prediction</a> to pre-fill your content, or type directly in the tool below.
              </div>
            )}

            {renderTool(activeTool)}

            {/* Quick-switch to other tools */}
            <div style={{ marginTop: '32px' }}>
              <div style={{ fontSize: '0.72rem', color: '#334155', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '14px' }}>
                Other Tools
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {TOOLS.filter(t => t.id !== activeTool).map(tool => (
                  <button
                    key={tool.id}
                    onClick={() => setActiveTool(tool.id)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      border: `1px solid ${tool.color}20`,
                      background: `${tool.color}08`,
                      color: tool.color,
                      fontSize: '0.75rem', fontWeight: 700,
                      transition: 'all 0.2s',
                      display: 'flex', alignItems: 'center', gap: '6px',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = `${tool.color}45`;
                      e.currentTarget.style.background = `${tool.color}14`;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = `${tool.color}20`;
                      e.currentTarget.style.background = `${tool.color}08`;
                    }}
                  >
                    {tool.emoji} {tool.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ToolsPage;
