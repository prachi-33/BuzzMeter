import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PredictContext } from '../context/PredictContext';
import { Heatmap } from '../components/Heatmap';
import { FeatureChart } from '../components/FeatureChart';
import { SuggestionCard } from '../components/SuggestionCard';
import ScoreTicker from '../components/ScoreTicker';
import VerdictBadge from '../components/VerdictBadge';
import ViralDNARadar from '../components/ViralDNARadar';
import ABTitleTester from '../components/ABTitleTester';
import HashtagPowerRanker from '../components/HashtagPowerRanker';
import ContentDecayEstimator from '../components/ContentDecayEstimator';
import AutoRewriteEngine from '../components/AutoRewriteEngine';
import HookGenerator from '../components/HookGenerator';
import ViralityReport from '../components/ViralityReport';
import CompetitorAnalysisBot from '../components/CompetitorAnalysisBot';
import PredictionHistoryTimeline from '../components/PredictionHistoryTimeline';
import ParticleBackground from '../components/ParticleBackground';
import HybridScorePanel from '../components/HybridScorePanel';
import { SkeletonResultPage } from '../components/SkeletonLoaders';
import { RefreshCcw, CalendarDays, AlertTriangle, BarChart2, Sparkles, Trophy } from 'lucide-react';
import ReactConfetti from 'react-confetti';

export const Result = () => {
  const { predictionData, suggestionsData, heatmapData, hybridData, formData } = useContext(PredictContext);
  const navigate = useNavigate();
  const [showConfetti, setShowConfetti] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [historyEntry, setHistoryEntry] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!predictionData) {
      navigate('/predict');
      return;
    }
    // Brief delay to show skeletons
    const t = setTimeout(() => setLoaded(true), 600);
    return () => clearTimeout(t);
  }, [predictionData, navigate]);

  useEffect(() => {
    if (predictionData?.virality_score >= 85) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 6000);
    }
    if (predictionData) {
      setHistoryEntry({
        id: Date.now(),
        score: predictionData.virality_score,
        platform: formData?.platform || 'Unknown',
        text: (formData?.post_text || '').slice(0, 60) + '...',
        timestamp: Date.now(),
      });
    }
  }, [predictionData]);

  if (!predictionData) return null;
  if (!loaded) return <SkeletonResultPage />;

  const score = predictionData.virality_score;
  const TABS = [
    { id: 'overview', label: '📊 Overview' },
    { id: 'ai-tools', label: '🤖 AI Tools' },
    { id: 'analysis', label: '🔬 Analysis' },
    { id: 'history', label: '📜 History' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', position: 'relative' }}>
      {showConfetti && (
        <ReactConfetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={350}
          colors={['#a855f7', '#ec4899', '#06b6d4', '#fbbf24', '#10b981', '#f97316']}
        />
      )}

      <ParticleBackground score={score} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '1200px', margin: '0 auto', padding: '80px 24px 60px' }}>
        
        {/* ===== PAGE HEADER ===== */}
        <div style={{ textAlign: 'center', marginBottom: '40px', animation: 'fade-up 0.5s ease-out' }}>
          <h1 style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
            fontWeight: 900,
            color: '#f1f5f9',
            marginBottom: '8px',
          }}>
            Prediction Results
          </h1>
          <p style={{ color: '#475569', fontSize: '0.9rem' }}>
            {formData?.platform || 'Your Platform'} • {formData?.content_type || 'text'} content
          </p>
        </div>

        {/* ===== HERO SCORE ROW ===== */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '20px',
          marginBottom: '32px',
          animation: 'fade-up 0.6s ease-out 0.1s both',
        }}>
          {/* Score Card */}
          <div className="glass-card" style={{ padding: '36px 24px', textAlign: 'center', gridColumn: 'span 1' }}>
            <ScoreTicker score={score} duration={2200} />
            <div style={{ marginTop: '24px' }}>
              <VerdictBadge score={score} />
            </div>
            <div style={{ marginTop: '16px', padding: '10px 16px', background: 'rgba(168,85,247,0.07)', border: '1px solid rgba(168,85,247,0.15)', borderRadius: '10px' }}>
              <div style={{ fontSize: '0.72rem', color: '#64748b', marginBottom: '4px' }}>Confidence Level</div>
              <div style={{ fontWeight: 700, color: '#a855f7' }}>{predictionData.confidence}</div>
            </div>

            {/* Image Boost Badge */}
            {formData?.image_features && (
              <div style={{ marginTop: '12px', padding: '10px', background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: '10px' }}>
                <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 700 }}>📸 Image Boost Active</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
                  Visual content adding +{(formData.image_features.image_engagement_score * 25).toFixed(1)} pts
                </div>
              </div>
            )}

            <button
              onClick={() => navigate('/predict')}
              style={{
                marginTop: '20px',
                width: '100%',
                padding: '12px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '10px',
                color: '#64748b',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '0.875rem',
                fontWeight: 600,
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
            >
              <RefreshCcw size={16} /> New Prediction
            </button>
          </div>

          {/* Viral DNA Radar */}
          <div className="glass-card" style={{ padding: '24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', alignSelf: 'flex-start' }}>
              <div style={{ padding: '6px', background: 'rgba(6,182,212,0.15)', borderRadius: '8px' }}>
                <BarChart2 size={18} color="#06b6d4" />
              </div>
              <h3 style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '0.95rem' }}>Viral DNA Radar</h3>
            </div>
            <ViralDNARadar predictionData={predictionData} formData={formData} />
          </div>

          {/* Platform Pattern Card */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Sparkles size={18} color="#a855f7" />
              <h3 style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '0.95rem' }}>Platform Intelligence</h3>
            </div>
            <div style={{
              padding: '16px',
              background: 'rgba(168,85,247,0.07)',
              border: '1px solid rgba(168,85,247,0.15)',
              borderRadius: '12px',
              marginBottom: '16px',
            }}>
              <div style={{ fontWeight: 800, color: '#a855f7', marginBottom: '8px', fontSize: '1.1rem' }}>
                {predictionData.platform_name || 'Platform'}
              </div>
              <p style={{ fontSize: '0.83rem', color: '#94a3b8', lineHeight: 1.6 }}>
                On <strong style={{ color: '#f1f5f9' }}>{predictionData.platform_name || 'your platform'}</strong>, viral posts typically feature{' '}
                <strong>
                  {predictionData.platform_name === 'Twitter' ? 'short text with strong sentiment and 1-2 highly targeted hashtags.' :
                   predictionData.platform_name === 'Instagram' ? 'visual content with high positivity and 10-15 niche hashtags.' :
                   predictionData.platform_name === 'LinkedIn' ? 'long-form personal stories (800-2000 chars) with emotional hooks.' :
                   predictionData.platform_name === 'TikTok' ? 'ultra-short hooks in the first 3 seconds with trending sounds.' :
                   predictionData.platform_name === 'YouTube' ? 'curiosity-gap titles with strong thumbnail contrast.' :
                   'optimized text length with strong engagement signals.'}
                </strong>
              </p>
            </div>

            {/* Content decay mini */}
            <ContentDecayEstimator
              platform={formData?.platform}
              contentType={formData?.content_type}
              score={score}
            />
          </div>
        </div>

        {/* ===== TABS ===== */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '24px', overflowX: 'auto', paddingBottom: '4px' }}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              id={`result-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '10px 18px',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
                border: '1px solid',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
                background: activeTab === tab.id ? 'rgba(168,85,247,0.15)' : 'rgba(255,255,255,0.03)',
                borderColor: activeTab === tab.id ? '#a855f7' : 'rgba(255,255,255,0.06)',
                color: activeTab === tab.id ? '#a855f7' : '#64748b',
                boxShadow: activeTab === tab.id ? 'var(--glow-purple)' : 'none',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ===== TAB CONTENT ===== */}

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', animation: 'fade-up 0.4s ease-out' }}>
            {/* SHAP Analysis */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: '6px' }}>Why This Score? (SHAP)</h3>
              <p style={{ fontSize: '0.78rem', color: '#475569', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                🟩 Green bars boost score. 🟥 Red bars pull it lower.
              </p>
              <FeatureChart shapData={predictionData.shap_features} />
            </div>

            {/* Suggestions */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <AlertTriangle size={18} color="#fbbf24" />
                <h3 style={{ fontWeight: 700, color: '#f1f5f9' }}>Top Actionable Suggestions</h3>
              </div>
              {suggestionsData && suggestionsData.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {suggestionsData.map((sug, idx) => (
                    <SuggestionCard key={idx} suggestion={sug} />
                  ))}
                </div>
              ) : (
                <div style={{ padding: '20px', background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: '12px', textAlign: 'center' }}>
                  <Trophy size={24} color="#10b981" style={{ margin: '0 auto 8px' }} />
                  <p style={{ fontWeight: 600, color: '#10b981', fontSize: '0.9rem' }}>Your post is fully optimized!</p>
                  <p style={{ color: '#475569', fontSize: '0.8rem', marginTop: '4px' }}>Our AI found no significant improvements to suggest.</p>
                </div>
              )}
            </div>

            {/* Peak Posting Windows Heatmap */}
            {heatmapData && (
              <div className="glass-card" style={{ padding: '24px', gridColumn: '1 / -1' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <CalendarDays size={18} color="#a855f7" />
                  <h3 style={{ fontWeight: 700, color: '#f1f5f9' }}>Peak Posting Windows</h3>
                </div>
                <p style={{ fontSize: '0.78rem', color: '#475569', marginBottom: '20px' }}>
                  Darker = higher viral probability. Find your sweet spot.
                </p>
                <Heatmap heatmapData={heatmapData.heatmap} absolutePeak={heatmapData.absolute_peak} />
              </div>
            )}

            {/* Hybrid Score Panel */}
            {hybridData && (
              <div style={{ gridColumn: '1 / -1' }}>
                <HybridScorePanel hybridData={hybridData} platform={formData?.platform} />
              </div>
            )}
          </div>
        )}

        {/* AI TOOLS TAB */}
        {activeTab === 'ai-tools' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', animation: 'fade-up 0.4s ease-out' }}>
            <AutoRewriteEngine
              originalText={formData?.post_text}
              platform={formData?.platform}
              score={score}
            />
            <HookGenerator
              originalText={formData?.post_text}
              platform={formData?.platform}
            />
            <ABTitleTester
              platform={formData?.platform}
              formData={formData}
            />
            <HashtagPowerRanker formData={formData} />
            <CompetitorAnalysisBot platform={formData?.platform} />
            <ViralityReport
              predictionData={predictionData}
              formData={formData}
              suggestionsData={suggestionsData}
            />
          </div>
        )}

        {/* ANALYSIS TAB */}
        {activeTab === 'analysis' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px', animation: 'fade-up 0.4s ease-out' }}>
            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: '20px' }}>Feature Impact Analysis</h3>
              <FeatureChart shapData={predictionData.shap_features} />
            </div>
            <ViralDNARadar predictionData={predictionData} formData={formData} />
            <ContentDecayEstimator
              platform={formData?.platform}
              contentType={formData?.content_type}
              score={score}
            />
            {hybridData && (
              <HybridScorePanel hybridData={hybridData} platform={formData?.platform} />
            )}
          </div>
        )}

        {/* HISTORY TAB */}
        {activeTab === 'history' && (
          <div style={{ maxWidth: '700px', animation: 'fade-up 0.4s ease-out' }}>
            <PredictionHistoryTimeline
              newEntry={historyEntry}
              onSelect={(entry) => console.log('Selected:', entry)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
