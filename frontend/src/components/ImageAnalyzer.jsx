import React, { useState, useRef } from 'react';
import axios from 'axios';
import { UploadCloud, Image as ImageIcon, Loader2, CheckCircle2, AlertCircle, Zap } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const ImageAnalyzer = ({ onImageProcessed }) => {
  const [dragActive, setDragActive] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [features, setFeatures] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const processImage = async (file) => {
    if (!file.type.match('image.*')) return;
    if (file.size > 10 * 1024 * 1024) return;

    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);

    setIsAnalyzing(true);
    setFeatures(null);
    onImageProcessed && onImageProcessed(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(`${API_BASE}/analyze-image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const { image_features, virality_insights } = response.data;
      setFeatures({ ...image_features, insights: virality_insights });
      onImageProcessed && onImageProcessed(image_features, virality_insights);
    } catch (error) {
      console.error(error);
      onImageProcessed && onImageProcessed(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) processImage(e.dataTransfer.files[0]);
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files?.[0]) processImage(e.target.files[0]);
  };

  const pill = (label, value, color) => (
    <div style={{
      background: `${color}12`,
      border: `1px solid ${color}30`,
      borderRadius: '10px',
      padding: '8px 14px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '3px',
    }}>
      <span style={{ fontSize: '0.65rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
      <span style={{ fontWeight: 800, color, fontSize: '0.9rem' }}>{value}</span>
    </div>
  );

  return (
    <div style={{
      marginTop: '20px',
      borderTop: '1px solid rgba(168,85,247,0.1)',
      paddingTop: '20px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
        <ImageIcon size={18} color="#a855f7" />
        <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>
          Visual Virality Check <span style={{ color: '#334155', fontWeight: 500, textTransform: 'none' }}>(optional)</span>
        </h4>
      </div>

      {/* Upload Zone */}
      {!imagePreview && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current.click()}
          style={{
            border: `2px dashed ${dragActive ? '#a855f7' : 'rgba(168,85,247,0.2)'}`,
            borderRadius: '14px',
            padding: '28px 16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: 'pointer',
            background: dragActive ? 'rgba(168,85,247,0.06)' : 'rgba(255,255,255,0.02)',
            transition: 'all 0.25s',
          }}
        >
          <input ref={fileInputRef} type="file" style={{ display: 'none' }} accept="image/png,image/jpeg,image/webp" onChange={handleChange} />
          <UploadCloud size={32} color={dragActive ? '#a855f7' : '#334155'} />
          <p style={{ color: '#64748b', fontSize: '0.82rem', fontWeight: 600, margin: 0 }}>
            Drop image or <span style={{ color: '#a855f7' }}>browse</span>
          </p>
          <p style={{ color: '#334155', fontSize: '0.72rem', margin: 0 }}>JPG / PNG / WEBP · Max 10MB</p>
        </div>
      )}

      {/* Preview + Results */}
      {imagePreview && (
        <div style={{
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(168,85,247,0.12)',
          borderRadius: '14px',
          padding: '16px',
          position: 'relative',
        }}>
          <button
            onClick={() => { setImagePreview(null); setFeatures(null); onImageProcessed && onImageProcessed(null); }}
            style={{
              position: 'absolute', top: '10px', right: '10px',
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: '8px', padding: '4px 10px', color: '#f87171',
              fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
            }}
          >
            Remove ✕
          </button>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <img src={imagePreview} alt="Preview" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '10px', border: '1px solid rgba(168,85,247,0.2)', flexShrink: 0 }} />

            <div style={{ flex: 1, minWidth: '180px' }}>
              {isAnalyzing ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80px', gap: '8px' }}>
                  <Loader2 size={24} color="#a855f7" style={{ animation: 'spin 1s linear infinite' }} />
                  <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>Scanning visual features...</p>
                </div>
              ) : features ? (
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <CheckCircle2 size={13} /> Visual Data Extracted
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                    {pill('Faces', features.image_has_faces ? '✅ Yes' : '❌ None', '#10b981')}
                    {pill('Brightness', `${Math.round(features.image_brightness * 100)}%`, '#fbbf24')}
                    {pill('Vividness', `${Math.round(features.image_colorfulness * 100)}%`, '#ec4899')}
                    {pill('Text', features.image_text_overlay ? 'Has Text' : 'Clean', '#06b6d4')}
                  </div>
                  <div style={{
                    background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(6,182,212,0.1))',
                    border: '1px solid rgba(16,185,129,0.2)',
                    borderRadius: '10px',
                    padding: '10px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>CV Engagement Score</div>
                      <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '1.3rem', fontWeight: 900, color: '#10b981' }}>
                        {features.image_engagement_score} <span style={{ fontSize: '0.8rem', color: '#475569' }}>/ 1.0</span>
                      </div>
                    </div>
                    <Zap size={20} color="#10b981" fill="#10b981" />
                  </div>
                  {features.insights?.length > 0 && (
                    <div style={{ marginTop: '8px' }}>
                      {features.insights.map((ins, i) => (
                        <div key={i} style={{ fontSize: '0.73rem', color: '#94a3b8', marginTop: '3px' }}>{ins}</div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', fontSize: '0.78rem' }}>
                  <AlertCircle size={16} /> Analysis failed — check backend connection
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
