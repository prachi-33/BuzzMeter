import React, { useEffect, useRef } from 'react';

/**
 * ViralDNARadar — Holographic glowing radar chart with 6 axes.
 * Axes: Emotion, Hook, Timing, Shareability, Trend-fit, Platform-fit
 * Scores are derived from prediction data / heuristics.
 */
const ViralDNARadar = ({ predictionData, formData }) => {
  const canvasRef = useRef(null);

  const deriveRadarScores = () => {
    if (!predictionData) return [50, 50, 50, 50, 50, 50];

    const score = predictionData.virality_score || 50;
    const shap = predictionData.shap_features || [];

    // Map SHAP features to radar axes
    const getShapContrib = (names) => {
      const match = shap.find(f => names.some(n => f.name.toLowerCase().includes(n)));
      return match ? Math.min(100, Math.max(0, 50 + match.value * 200)) : score * 0.8 + Math.random() * 20;
    };

    return [
      Math.min(100, getShapContrib(['sentiment', 'vader', 'subjectivity'])),     // Emotion
      Math.min(100, getShapContrib(['word', 'question', 'exclamation'])),         // Hook
      Math.min(100, getShapContrib(['hour', 'day'])),                              // Timing
      Math.min(100, score * 0.7 + Math.random() * score * 0.3),                   // Shareability
      Math.min(100, getShapContrib(['hashtag', 'cluster'])),                       // Trend-fit
      Math.min(100, getShapContrib(['platform', 'content_type', 'follower'])),    // Platform-fit
    ].map(v => Math.round(v));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const R = Math.min(W, H) * 0.38;

    const labels = ['Emotion', 'Hook', 'Timing', 'Shareability', 'Trend-fit', 'Platform-fit'];
    const scores = deriveRadarScores();
    const N = labels.length;
    const colors = ['#a855f7', '#06b6d4', '#10b981', '#fbbf24', '#f97316', '#ec4899'];

    ctx.clearRect(0, 0, W, H);

    // Helper: get point on axis
    const getPoint = (idx, fraction) => {
      const angle = (Math.PI * 2 * idx) / N - Math.PI / 2;
      return {
        x: cx + Math.cos(angle) * R * fraction,
        y: cy + Math.sin(angle) * R * fraction,
      };
    };

    // Draw background rings
    [0.2, 0.4, 0.6, 0.8, 1.0].forEach(frac => {
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const p = getPoint(i, frac);
        i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.strokeStyle = `rgba(168, 85, 247, ${0.08 + frac * 0.05})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Draw axis lines
    for (let i = 0; i < N; i++) {
      const p = getPoint(i, 1);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = `rgba(168, 85, 247, 0.15)`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw data polygon
    const fractions = scores.map(s => s / 100);

    // Glow fill
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const p = getPoint(i, fractions[i]);
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();

    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
    gradient.addColorStop(0, 'rgba(168, 85, 247, 0.5)');
    gradient.addColorStop(0.5, 'rgba(6, 182, 212, 0.25)');
    gradient.addColorStop(1, 'rgba(236, 72, 153, 0.1)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Stroke data polygon
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const p = getPoint(i, fractions[i]);
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#a855f7';
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    // Draw dots at each axis vertex
    for (let i = 0; i < N; i++) {
      const p = getPoint(i, fractions[i]);
      ctx.save();
      ctx.shadowBlur = 12;
      ctx.shadowColor = colors[i];
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = colors[i];
      ctx.fill();
      ctx.restore();
    }

    // Draw labels
    ctx.font = `bold 11px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < N; i++) {
      const labelPos = getPoint(i, 1.22);
      const scorePos = getPoint(i, 1.08);

      ctx.fillStyle = colors[i];
      ctx.fillText(labels[i].toUpperCase(), labelPos.x, labelPos.y);

      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = `bold 13px 'Orbitron', sans-serif`;
      ctx.fillText(scores[i], scorePos.x, scorePos.y);
      ctx.font = `bold 11px Inter, sans-serif`;
    }
  }, [predictionData, formData]);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <canvas
        ref={canvasRef}
        width={380}
        height={380}
        className="animate-radar-pulse"
        style={{
          maxWidth: '100%',
          filter: 'drop-shadow(0 0 20px rgba(168, 85, 247, 0.3))',
        }}
      />
    </div>
  );
};

export default ViralDNARadar;
