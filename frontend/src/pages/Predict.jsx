import React from 'react';
import { PredictForm } from '../components/PredictForm';
import ParticleBackground from '../components/ParticleBackground';

export const Predict = () => {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
      <ParticleBackground score={40} />

      {/* Gradient orbs */}
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '10%',
        width: '400px',
        height: '400px',
        background: 'radial-gradient(circle, rgba(168, 85, 247, 0.1) 0%, transparent 70%)',
        pointerEvents: 'none',
        zIndex: 0,
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '10%',
        width: '350px',
        height: '350px',
        background: 'radial-gradient(circle, rgba(6, 182, 212, 0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
        zIndex: 0,
      }} />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '600px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{
            fontFamily: "'Orbitron', sans-serif",
            fontSize: 'clamp(1.5rem, 3vw, 2.2rem)',
            fontWeight: 900,
            background: 'linear-gradient(135deg, #f1f5f9, #94a3b8)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '8px',
          }}>
            Analyze Your Content
          </h1>
          <p style={{ color: '#475569', fontSize: '0.9rem' }}>
            3 steps · Under 10 seconds · Full ML analysis
          </p>
        </div>

        <PredictForm />
      </div>
    </div>
  );
};
