import React, { useState } from 'react';
import axios from 'axios';
import { Loader2, Zap, AlignLeft, BarChart2 } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

/**
 * ABTitleTester — Input 2 titles, get ML-powered winner with reasoning.
 */
const ABTitleTester = ({ platform = 'Twitter', formData }) => {
  const [titleA, setTitleA] = useState('');
  const [titleB, setTitleB] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const buildPayload = (title) => ({
    ...formData,
    post_text: title,
    platform: platform,
  });

  const handleTest = async () => {
    if (!titleA.trim() || !titleB.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const [resA, resB] = await Promise.all([
        axios.post(`${API_BASE}/predict`, buildPayload(titleA)),
        axios.post(`${API_BASE}/predict`, buildPayload(titleB)),
      ]);

      const scoreA = resA.data.virality_score;
      const scoreB = resB.data.virality_score;
      const winner = scoreA >= scoreB ? 'A' : 'B';

      const generateReason = (winner, loser, winnerTitle, loserTitle, wScore, lScore) => {
        const diff = wScore - lScore;
        if (diff > 30) return `Title ${winner} dominates by ${diff} points. It likely has stronger emotional triggers and better hook structure.`;
        if (diff > 15) return `Title ${winner} wins clearly (+${diff}pts). Better sentiment alignment for ${platform}.`;
        return `Title ${winner} edges ahead (+${diff}pts). Both are close — try adding power words to ${winner === 'A' ? 'A' : 'B'}.`;
      };

      setResult({
        scoreA,
        scoreB,
        winner,
        reason: generateReason(
          winner,
          winner === 'A' ? 'B' : 'A',
          winner === 'A' ? titleA : titleB,
          winner === 'A' ? titleB : titleA,
          winner === 'A' ? scoreA : scoreB,
          winner === 'A' ? scoreB : scoreA,
        ),
      });
    } catch {
      setResult({ error: true });
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(168, 85, 247, 0.2)',
    borderRadius: '10px',
    padding: '12px 16px',
    color: '#f1f5f9',
    fontSize: '0.9rem',
    outline: 'none',
    fontFamily: 'Inter, sans-serif',
    transition: 'all 0.3s',
  };

  return (
    <div className="glass-card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <div style={{ padding: '8px', background: 'rgba(168, 85, 247, 0.15)', borderRadius: '10px' }}>
          <BarChart2 size={20} color="#a855f7" />
        </div>
        <div>
          <h3 style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '1rem' }}>A/B Title Tester</h3>
          <p style={{ fontSize: '0.75rem', color: '#64748b' }}>ML picks the stronger title with reasoning</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Title A */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span style={{
            background: 'linear-gradient(135deg, #a855f7, #ec4899)',
            color: 'white',
            fontWeight: 800,
            fontSize: '0.8rem',
            padding: '4px 10px',
            borderRadius: '6px',
            flexShrink: 0,
            fontFamily: "'Orbitron', sans-serif",
          }}>A</span>
          <input
            type="text"
            value={titleA}
            onChange={e => setTitleA(e.target.value)}
            placeholder="First title option..."
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#a855f7'}
            onBlur={e => e.target.style.borderColor = 'rgba(168, 85, 247, 0.2)'}
          />
        </div>

        {/* Title B */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span style={{
            background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
            color: 'white',
            fontWeight: 800,
            fontSize: '0.8rem',
            padding: '4px 10px',
            borderRadius: '6px',
            flexShrink: 0,
            fontFamily: "'Orbitron', sans-serif",
          }}>B</span>
          <input
            type="text"
            value={titleB}
            onChange={e => setTitleB(e.target.value)}
            placeholder="Second title option..."
            style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#06b6d4'}
            onBlur={e => e.target.style.borderColor = 'rgba(168, 85, 247, 0.2)'}
          />
        </div>

        <button
          onClick={handleTest}
          disabled={loading || !titleA.trim() || !titleB.trim()}
          style={{
            background: 'linear-gradient(135deg, #a855f7, #ec4899)',
            border: 'none',
            borderRadius: '10px',
            padding: '12px',
            color: 'white',
            fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '0.9rem',
            transition: 'all 0.3s',
          }}
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
          {loading ? 'Analyzing...' : 'Compare Titles'}
        </button>
      </div>

      {/* Results */}
      {result && !result.error && (
        <div style={{ marginTop: '16px', animation: 'fade-up 0.4s ease-out' }}>
          {/* Score comparison bar */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            {['A', 'B'].map(t => {
              const s = t === 'A' ? result.scoreA : result.scoreB;
              const isWinner = result.winner === t;
              return (
                <div key={t} style={{
                  flex: 1,
                  background: isWinner
                    ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(236, 72, 153, 0.2))'
                    : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${isWinner ? '#a855f7' : 'rgba(255,255,255,0.06)'}`,
                  borderRadius: '12px',
                  padding: '12px',
                  textAlign: 'center',
                  boxShadow: isWinner ? '0 0 20px rgba(168, 85, 247, 0.2)' : 'none',
                }}>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: '4px' }}>Title {t}</div>
                  <div style={{
                    fontFamily: "'Orbitron', sans-serif",
                    fontSize: '1.8rem',
                    fontWeight: 900,
                    color: isWinner ? '#a855f7' : '#475569',
                  }}>{s}</div>
                  {isWinner && (
                    <div style={{ fontSize: '0.7rem', color: '#a855f7', marginTop: '4px', fontWeight: 700 }}>
                      🏆 WINNER
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Reasoning */}
          <div style={{
            background: 'rgba(168, 85, 247, 0.07)',
            border: '1px solid rgba(168, 85, 247, 0.15)',
            borderRadius: '10px',
            padding: '12px',
            fontSize: '0.82rem',
            color: '#94a3b8',
            lineHeight: 1.6,
          }}>
            <AlignLeft size={14} color="#a855f7" style={{ display: 'inline', marginRight: '6px' }} />
            {result.reason}
          </div>
        </div>
      )}

      {result?.error && (
        <div style={{ marginTop: '12px', color: '#ef4444', fontSize: '0.8rem', textAlign: 'center' }}>
          ⚠️ Could not analyze. Is the backend running?
        </div>
      )}
    </div>
  );
};

export default ABTitleTester;
