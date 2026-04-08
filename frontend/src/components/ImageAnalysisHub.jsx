import React, { useState, useRef, useCallback } from 'react';
import axios from 'axios';
import {
  UploadCloud, Camera, Loader2, CheckCircle2, AlertCircle, Zap,
  Eye, Smile, Palette, Type, LayoutGrid, Image, Star, Share2,
  Hash, FileText, Play, ChevronDown, ChevronUp, RefreshCw
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const PLATFORMS_IMG = [
  { id: 'Instagram', color: '#f97316', emoji: '📸' },
  { id: 'Twitter', color: '#06b6d4', emoji: '𝕏' },
  { id: 'YouTube', color: '#ef4444', emoji: '▶️' },
  { id: 'TikTok', color: '#ec4899', emoji: '♪' },
  { id: 'LinkedIn', color: '#3b82f6', emoji: '💼' },
];

const ScoreBar = ({ score, color = '#a855f7', label, max = 100 }) => {
  const pct = Math.min(100, Math.max(0, (score / max) * 100));
  return (
    <div style={{ marginBottom: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: '0.72rem', color, fontWeight: 800 }}>{typeof score === 'number' ? Math.round(score) : score}{typeof score === 'number' ? (max === 10 ? '/10' : '/100') : ''}</span>
      </div>
      <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${color}, ${color}aa)`,
          borderRadius: '99px',
          transition: 'width 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
        }} />
      </div>
    </div>
  );
};

const Tag = ({ text, color = '#a855f7' }) => (
  <span style={{
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '0.72rem',
    fontWeight: 700,
    background: `${color}15`,
    color,
    border: `1px solid ${color}30`,
    margin: '3px',
  }}>
    {text}
  </span>
);

const SectionBlock = ({ icon: Icon, title, color = '#a855f7', children }) => (
  <div style={{
    background: 'rgba(255,255,255,0.02)',
    border: `1px solid ${color}20`,
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '12px',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '12px' }}>
      <Icon size={15} color={color} />
      <span style={{ fontSize: '0.73rem', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{title}</span>
    </div>
    {children}
  </div>
);

export const ImageAnalysisHub = () => {
  const [activeTab, setActiveTab] = useState('single'); // single | ab | captions
  const [platform, setPlatform] = useState('Instagram');

  // Single image state
  const [dragActive, setDragActive] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [basicFeatures, setBasicFeatures] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});

  // A/B state
  const [imageA, setImageA] = useState({ preview: null, file: null });
  const [imageB, setImageB] = useState({ preview: null, file: null });
  const [abResult, setAbResult] = useState(null);
  const [isAbAnalyzing, setIsAbAnalyzing] = useState(false);

  const fileRef = useRef(null);
  const fileARef = useRef(null);
  const fileBRef = useRef(null);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  }, []);

  const loadPreview = (file, setFn) => {
    const reader = new FileReader();
    reader.onload = (e) => setFn(prev => ({ ...prev, preview: e.target.result }));
    reader.readAsDataURL(file);
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f && f.type.match('image.*')) {
      setImageFile(f);
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreview(ev.target.result);
      reader.readAsDataURL(f);
      setAnalysisResult(null);
      setBasicFeatures(null);
    }
  };

  const handleFileChange = (e, type) => {
    const f = e.target.files?.[0];
    if (!f || !f.type.match('image.*')) return;
    if (type === 'single') {
      setImageFile(f);
      const r = new FileReader();
      r.onload = (ev) => setImagePreview(ev.target.result);
      r.readAsDataURL(f);
      setAnalysisResult(null);
      setBasicFeatures(null);
    } else if (type === 'a') {
      setImageA({ preview: null, file: f });
      loadPreview(f, setImageA);
      setAbResult(null);
    } else if (type === 'b') {
      setImageB({ preview: null, file: f });
      loadPreview(f, setImageB);
      setAbResult(null);
    }
  };

  const runAnalysis = async () => {
    if (!imageFile) return;
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setBasicFeatures(null);

    const fd = new FormData();
    fd.append('file', imageFile);

    const fdAdv = new FormData();
    fdAdv.append('file', imageFile);
    fdAdv.append('platform', platform);

    try {
      const [basicRes, advRes] = await Promise.all([
        axios.post(`${API_BASE}/analyze-image`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
        axios.post(`${API_BASE}/analyze-image-advanced`, fdAdv, { headers: { 'Content-Type': 'multipart/form-data' } }),
      ]);
      setBasicFeatures(basicRes.data.image_features);
      setAnalysisResult(advRes.data);
    } catch (err) {
      console.error(err);
      setAnalysisResult({ error: 'Analysis failed. Ensure backend is running and GROQ_API_KEY is set.' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const runAbTest = async () => {
    if (!imageA.file || !imageB.file) return;
    setIsAbAnalyzing(true);
    setAbResult(null);

    const fd = new FormData();
    fd.append('file_a', imageA.file);
    fd.append('file_b', imageB.file);
    fd.append('platform', platform);

    try {
      const res = await axios.post(`${API_BASE}/analyze-image-ab`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setAbResult(res.data);
    } catch (err) {
      setAbResult({ error: 'A/B test failed. Ensure backend and GROQ_API_KEY are set.' });
    } finally {
      setIsAbAnalyzing(false);
    }
  };

  const toggle = (key) => setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));

  const cardStyle = {
    background: 'rgba(13,22,38,0.85)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(168,85,247,0.15)',
    borderRadius: '20px',
    padding: '28px',
    width: '100%',
  };

  const tabBtn = (id, label, icon) => (
    <button
      onClick={() => setActiveTab(id)}
      style={{
        padding: '9px 20px',
        borderRadius: '10px',
        border: `1px solid ${activeTab === id ? 'rgba(168,85,247,0.4)' : 'rgba(255,255,255,0.06)'}`,
        background: activeTab === id ? 'rgba(168,85,247,0.15)' : 'transparent',
        color: activeTab === id ? '#a855f7' : '#475569',
        fontSize: '0.8rem',
        fontWeight: 700,
        cursor: 'pointer',
        transition: 'all 0.2s',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
      }}
    >
      {icon} {label}
    </button>
  );

  return (
    <div style={cardStyle}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{
          fontFamily: 'Orbitron, sans-serif',
          fontSize: '1.3rem',
          fontWeight: 900,
          background: 'linear-gradient(135deg, #f1f5f9, #a855f7)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '6px',
        }}>
          🖼️ Image Post Analysis
        </h2>
        <p style={{ color: '#475569', fontSize: '0.82rem', margin: 0 }}>
          Groq Vision AI analyzes composition, emotion, colors, text overlay and more.
        </p>
      </div>

      {/* Platform selector */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
        {PLATFORMS_IMG.map(p => (
          <button
            key={p.id}
            onClick={() => setPlatform(p.id)}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              cursor: 'pointer',
              border: `1px solid ${platform === p.id ? p.color : 'rgba(255,255,255,0.06)'}`,
              background: platform === p.id ? `${p.color}15` : 'rgba(255,255,255,0.02)',
              color: platform === p.id ? p.color : '#475569',
              fontSize: '0.75rem',
              fontWeight: 700,
              transition: 'all 0.2s',
            }}
          >
            {p.emoji} {p.id}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {tabBtn('single', 'Full Analysis', '🔬')}
        {tabBtn('ab', 'A/B Image Test', '⚔️')}
        {tabBtn('captions', 'Caption & Hashtags', '#️⃣')}
      </div>

      {/* ===== SINGLE IMAGE TAB ===== */}
      {activeTab === 'single' && (
        <div>
          {!imagePreview ? (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleFileDrop}
              onClick={() => fileRef.current.click()}
              style={{
                border: `2px dashed ${dragActive ? '#a855f7' : 'rgba(168,85,247,0.2)'}`,
                borderRadius: '16px',
                padding: '48px 24px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                cursor: 'pointer',
                background: dragActive ? 'rgba(168,85,247,0.05)' : 'rgba(255,255,255,0.01)',
                transition: 'all 0.25s',
              }}
            >
              <input ref={fileRef} type="file" style={{ display: 'none' }} accept="image/*" onChange={(e) => handleFileChange(e, 'single')} />
              <UploadCloud size={48} color={dragActive ? '#a855f7' : '#334155'} />
              <div style={{ textAlign: 'center' }}>
                <p style={{ color: '#94a3b8', fontSize: '0.95rem', fontWeight: 600, margin: '0 0 4px' }}>
                  Drop your post image here
                </p>
                <p style={{ color: '#334155', fontSize: '0.78rem', margin: 0 }}>
                  Supports JPG, PNG, WEBP · Max 10MB
                </p>
              </div>
              <button style={{
                marginTop: '8px',
                padding: '8px 20px',
                borderRadius: '10px',
                border: '1px solid rgba(168,85,247,0.3)',
                background: 'rgba(168,85,247,0.1)',
                color: '#a855f7',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}>
                Browse Files
              </button>
            </div>
          ) : (
            <div>
              {/* Image + action bar */}
              <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', alignItems: 'flex-start' }}>
                <img src={imagePreview} alt="Upload" style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '12px', border: '1px solid rgba(168,85,247,0.3)', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <p style={{ color: '#94a3b8', fontSize: '0.82rem', margin: '0 0 12px' }}>
                    Platform: <strong style={{ color: '#a855f7' }}>{platform}</strong> · Ready to analyze
                  </p>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      onClick={runAnalysis}
                      disabled={isAnalyzing}
                      style={{
                        padding: '10px 22px',
                        borderRadius: '10px',
                        border: 'none',
                        background: isAnalyzing ? 'rgba(168,85,247,0.4)' : 'linear-gradient(135deg, #a855f7, #ec4899)',
                        color: 'white',
                        fontSize: '0.85rem',
                        fontWeight: 800,
                        cursor: isAnalyzing ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: isAnalyzing ? 'none' : '0 0 20px rgba(168,85,247,0.4)',
                      }}
                    >
                      {isAnalyzing ? <><Loader2 size={16} /> Analyzing...</> : <><Zap size={16} fill="white" /> Run Deep Analysis</>}
                    </button>
                    <button
                      onClick={() => { setImagePreview(null); setImageFile(null); setAnalysisResult(null); setBasicFeatures(null); }}
                      style={{
                        padding: '10px 16px',
                        borderRadius: '10px',
                        border: '1px solid rgba(239,68,68,0.2)',
                        background: 'rgba(239,68,68,0.06)',
                        color: '#f87171',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Remove ✕
                    </button>
                  </div>
                </div>
              </div>

              {/* Results */}
              {analysisResult?.error && (
                <div style={{ padding: '14px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '12px', color: '#f87171', fontSize: '0.82rem' }}>
                  ⚠️ {analysisResult.error}
                </div>
              )}

              {analysisResult && !analysisResult.error && (
                <div>
                  {/* Master scores */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                    gap: '10px',
                    marginBottom: '20px',
                  }}>
                    {[
                      { label: 'Virality Score', val: analysisResult.virality_score, color: '#a855f7', suffix: '/100' },
                      { label: 'Visual Hook', val: analysisResult.visual_hook_score, color: '#ec4899', suffix: '/100' },
                      { label: 'Aesthetic', val: analysisResult.aesthetic_score, color: '#fbbf24', suffix: '/10' },
                      { label: 'Cleanliness', val: analysisResult.clutter_score, color: '#10b981', suffix: '/100' },
                      { label: 'Meme Potential', val: analysisResult.meme_potential, color: '#06b6d4', suffix: '/100' },
                      { label: 'Platform Fit', val: analysisResult.platform_fit, color: '#f97316', suffix: '/100' },
                    ].map(item => (
                      <div key={item.label} style={{
                        background: `${item.color}08`,
                        border: `1px solid ${item.color}25`,
                        borderRadius: '12px',
                        padding: '12px',
                        textAlign: 'center',
                      }}>
                        <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.4rem', fontWeight: 900, color: item.color }}>
                          {item.val}
                        </div>
                        <div style={{ fontSize: '0.65rem', color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '2px' }}>
                          {item.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Face & Emotion */}
                  <SectionBlock icon={Smile} title="Face & Emotion Analysis" color="#ec4899">
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <Tag text={analysisResult.face_detected ? `✅ ${analysisResult.face_count} Face(s) Detected` : '❌ No Faces'} color="#ec4899" />
                      {analysisResult.face_detected && <Tag text={`😊 ${analysisResult.dominant_emotion}`} color="#f97316" />}
                      <Tag text={`CTR: ${analysisResult.estimated_ctr}`} color="#a855f7" />
                    </div>
                    {analysisResult.face_detected && (
                      <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '8px', marginBottom: 0 }}>
                        📊 Posts with happy faces get <strong style={{ color: '#ec4899' }}>38% more engagement</strong> on average.
                      </p>
                    )}
                  </SectionBlock>

                  {/* Color Psychology */}
                  <SectionBlock icon={Palette} title="Color Psychology" color="#fbbf24">
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                      {analysisResult.dominant_colors?.map((c, i) => (
                        <div key={i} style={{
                          display: 'flex', alignItems: 'center', gap: '6px',
                          padding: '4px 10px', borderRadius: '8px',
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600,
                        }}>
                          <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: c, border: '1px solid rgba(255,255,255,0.1)' }} />
                          {c}
                        </div>
                      ))}
                      {analysisResult.color_emotion && <Tag text={`⚡ ${analysisResult.color_emotion}`} color="#fbbf24" />}
                    </div>
                    {analysisResult.color_psychology && (
                      <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                        {analysisResult.color_psychology}
                      </p>
                    )}
                  </SectionBlock>

                  {/* Text Overlay */}
                  <SectionBlock icon={Type} title="Text Overlay Analysis" color="#06b6d4">
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                      <Tag text={analysisResult.has_text_overlay ? '✅ Text Detected' : '❌ No Text'} color="#06b6d4" />
                      {analysisResult.has_text_overlay && <Tag text={`Readability: ${analysisResult.text_readability}/100`} color="#10b981" />}
                    </div>
                    {analysisResult.text_content && (
                      <div style={{ background: 'rgba(6,182,212,0.05)', border: '1px solid rgba(6,182,212,0.12)', borderRadius: '8px', padding: '10px', fontSize: '0.78rem', color: '#94a3b8', fontStyle: 'italic' }}>
                        "{analysisResult.text_content}"
                      </div>
                    )}
                  </SectionBlock>

                  {/* Composition & Platform */}
                  <SectionBlock icon={LayoutGrid} title="Composition & Platform Fit" color="#10b981">
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                      <Tag text={`📐 ${analysisResult.composition_type}`} color="#10b981" />
                      <Tag text={`🎭 ${analysisResult.viral_archetype}`} color="#a855f7" />
                    </div>
                    <ScoreBar score={analysisResult.platform_fit} color="#10b981" label={`${platform} Fit`} />
                    <ScoreBar score={analysisResult.thumbnail_score} color="#fbbf24" label="Thumbnail Effectiveness" />
                    <ScoreBar score={analysisResult.accessibility_score} color="#06b6d4" label="Accessibility Score" />
                  </SectionBlock>

                  {/* Virality Hooks */}
                  <SectionBlock icon={Zap} title="What Makes It Viral" color="#a855f7">
                    {analysisResult.virality_hooks?.map((h, i) => (
                      <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '7px', alignItems: 'flex-start' }}>
                        <span style={{ color: '#a855f7', fontWeight: 800, flexShrink: 0 }}>→</span>
                        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{h}</span>
                      </div>
                    ))}
                  </SectionBlock>

                  {/* Before / After edit */}
                  <SectionBlock icon={RefreshCw} title="Before / After Suggestion" color="#f97316">
                    <div style={{
                      background: 'rgba(249,115,22,0.06)',
                      border: '1px solid rgba(249,115,22,0.15)',
                      borderRadius: '10px',
                      padding: '12px',
                      fontSize: '0.8rem',
                      color: '#94a3b8',
                      lineHeight: 1.6,
                    }}>
                      ✏️ {analysisResult.before_after_edit}
                    </div>
                  </SectionBlock>

                  {/* Improvements */}
                  <SectionBlock icon={Star} title="Improvement Suggestions" color="#fbbf24">
                    {analysisResult.improvement_suggestions?.map((s, i) => (
                      <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '7px' }}>
                        <span style={{ color: '#fbbf24', fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>
                        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{s}</span>
                      </div>
                    ))}
                  </SectionBlock>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ===== A/B IMAGE TEST TAB ===== */}
      {activeTab === 'ab' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
            {[
              { label: 'Image A', ref: fileARef, state: imageA, type: 'a', color: '#a855f7' },
              { label: 'Image B', ref: fileBRef, state: imageB, type: 'b', color: '#ec4899' },
            ].map(({ label, ref, state, type, color }) => (
              <div
                key={type}
                onClick={() => ref.current.click()}
                style={{
                  border: `2px dashed ${state.preview ? color : 'rgba(255,255,255,0.06)'}`,
                  borderRadius: '14px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  minHeight: '160px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(255,255,255,0.02)',
                  position: 'relative',
                  transition: 'all 0.2s',
                }}
              >
                <input ref={ref} type="file" style={{ display: 'none' }} accept="image/*" onChange={(e) => handleFileChange(e, type)} />
                {state.preview ? (
                  <img src={state.preview} alt={label} style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px' }}>
                    <UploadCloud size={32} color="#334155" />
                    <p style={{ color: '#475569', fontSize: '0.8rem', fontWeight: 600, marginTop: '8px' }}>{label}</p>
                  </div>
                )}
                {state.preview && (
                  <div style={{
                    position: 'absolute', top: '0', left: '0', right: '0',
                    background: 'linear-gradient(to bottom, rgba(0,0,0,0.5), transparent)',
                    padding: '8px 10px',
                    fontSize: '0.75rem', fontWeight: 800, color: 'white',
                    fontFamily: 'Orbitron, sans-serif',
                  }}>
                    {label}
                  </div>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={runAbTest}
            disabled={isAbAnalyzing || !imageA.file || !imageB.file}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '12px',
              border: 'none',
              background: (!imageA.file || !imageB.file || isAbAnalyzing) ? 'rgba(168,85,247,0.3)' : 'linear-gradient(135deg, #a855f7, #ec4899)',
              color: 'white',
              fontSize: '0.9rem',
              fontWeight: 800,
              cursor: (!imageA.file || !imageB.file || isAbAnalyzing) ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginBottom: '20px',
            }}
          >
            {isAbAnalyzing ? <><Loader2 size={18} /> Analyzing both images...</> : '⚔️ Run A/B Battle Test'}
          </button>

          {abResult?.error && (
            <div style={{ padding: '14px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '12px', color: '#f87171', fontSize: '0.82rem' }}>
              ⚠️ {abResult.error}
            </div>
          )}

          {abResult && !abResult.error && (
            <div>
              {/* Winner Banner */}
              <div style={{
                background: 'linear-gradient(135deg, rgba(168,85,247,0.15), rgba(236,72,153,0.1))',
                border: '1px solid rgba(168,85,247,0.3)',
                borderRadius: '14px',
                padding: '20px',
                textAlign: 'center',
                marginBottom: '16px',
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '4px' }}>🏆</div>
                <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.6rem', fontWeight: 900, color: '#a855f7' }}>
                  Image {abResult.winner} Wins!
                </div>
                <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '4px' }}>
                  Confidence: <strong style={{ color: '#10b981' }}>{abResult.confidence}%</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '12px' }}>
                  {[{ label: 'Image A', score: abResult.winner === 'A' ? abResult.winner_score : abResult.loser_score, color: abResult.winner === 'A' ? '#a855f7' : '#475569' },
                    { label: 'Image B', score: abResult.winner === 'B' ? abResult.winner_score : abResult.loser_score, color: abResult.winner === 'B' ? '#a855f7' : '#475569' }
                  ].map(item => (
                    <div key={item.label} style={{ textAlign: 'center' }}>
                      <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.4rem', fontWeight: 900, color: item.color }}>{item.score}</div>
                      <div style={{ fontSize: '0.68rem', color: '#475569' }}>{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <SectionBlock icon={Zap} title="Why The Winner Wins" color="#a855f7">
                <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: '10px' }}>{abResult.reasoning}</p>
                {abResult.winner_strengths?.map((s, i) => (
                  <div key={i} style={{ fontSize: '0.78rem', color: '#10b981', marginBottom: '4px' }}>✅ {s}</div>
                ))}
              </SectionBlock>

              {abResult.loser_weaknesses?.length > 0 && (
                <SectionBlock icon={AlertCircle} title="Where The Loser Falls Short" color="#ef4444">
                  {abResult.loser_weaknesses.map((w, i) => (
                    <div key={i} style={{ fontSize: '0.78rem', color: '#f87171', marginBottom: '4px' }}>⚠️ {w}</div>
                  ))}
                </SectionBlock>
              )}

              {abResult.what_to_take_from_loser && (
                <SectionBlock icon={Star} title="Hidden Gem in the Loser" color="#fbbf24">
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>💡 {abResult.what_to_take_from_loser}</p>
                </SectionBlock>
              )}
            </div>
          )}
        </div>
      )}

      {/* ===== CAPTIONS & HASHTAGS TAB ===== */}
      {activeTab === 'captions' && (
        <div>
          {!analysisResult ? (
            <div style={{
              textAlign: 'center',
              padding: '48px 24px',
              background: 'rgba(255,255,255,0.01)',
              border: '1px dashed rgba(168,85,247,0.15)',
              borderRadius: '16px',
            }}>
              <Camera size={40} color="#334155" style={{ marginBottom: '12px' }} />
              <p style={{ color: '#475569', fontSize: '0.85rem', fontWeight: 600 }}>
                First run a <strong style={{ color: '#a855f7' }}>Full Analysis</strong> on the Single Image tab
              </p>
              <p style={{ color: '#334155', fontSize: '0.78rem' }}>
                Groq Vision will read your image and generate platform-optimized captions + hashtags
              </p>
            </div>
          ) : (
            <div>
              {/* 3 Captions */}
              <SectionBlock icon={FileText} title={`${platform}-Optimized Captions`} color="#a855f7">
                {analysisResult.caption_suggestions?.map((cap, i) => (
                  <div
                    key={i}
                    style={{
                      background: `rgba(168,85,247,${i === 0 ? 0.08 : 0.04})`,
                      border: `1px solid rgba(168,85,247,${i === 0 ? 0.25 : 0.1})`,
                      borderRadius: '10px',
                      padding: '12px 14px',
                      marginBottom: '10px',
                      fontSize: '0.82rem',
                      color: '#94a3b8',
                      lineHeight: 1.6,
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                    onClick={() => navigator.clipboard?.writeText(cap)}
                  >
                    <span style={{ position: 'absolute', top: '8px', right: '10px', fontSize: '0.65rem', color: '#334155' }}>Click to copy</span>
                    <strong style={{ color: '#a855f7', fontSize: '0.7rem', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                      Option {i + 1} {i === 0 ? '🔥 Recommended' : ''}
                    </strong>
                    {cap}
                  </div>
                ))}
              </SectionBlock>

              {/* Hashtags */}
              <SectionBlock icon={Hash} title="AI-Generated Hashtags" color="#06b6d4">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {analysisResult.hashtag_suggestions?.map((tag, i) => (
                    <span
                      key={i}
                      onClick={() => navigator.clipboard?.writeText(tag)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: '20px',
                        background: `rgba(6,182,212,${i < 2 ? 0.15 : 0.07})`,
                        border: `1px solid rgba(6,182,212,${i < 2 ? 0.35 : 0.15})`,
                        color: i < 2 ? '#06b6d4' : '#475569',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      {tag.startsWith('#') ? tag : `#${tag}`}
                    </span>
                  ))}
                </div>
                <p style={{ fontSize: '0.72rem', color: '#334155', marginTop: '10px', marginBottom: 0 }}>
                  💡 Click any hashtag or caption to copy to clipboard
                </p>
              </SectionBlock>

              {/* Share triggers */}
              <SectionBlock icon={Share2} title="Viral Archetype & Share Triggers" color="#10b981">
                <Tag text={`🎭 ${analysisResult.viral_archetype} content`} color="#10b981" />
                <Tag text={`📣 ${analysisResult.estimated_ctr} CTR expected`} color="#fbbf24" />
              </SectionBlock>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageAnalysisHub;
