import React, { useState, useEffect } from 'react';
import { Clock, History, Trash2, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/**
 * PredictionHistoryTimeline — Scrollable timeline of past predictions with scores.
 * Persists to localStorage.
 */
const PredictionHistoryTimeline = ({ newEntry, onSelect }) => {
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('viral_prediction_history');
      if (stored) setHistory(JSON.parse(stored));
    } catch {
      setHistory([]);
    }
  }, []);

  // Add new entry when prediction completes
  useEffect(() => {
    if (!newEntry) return;
    setHistory(prev => {
      const updated = [newEntry, ...prev].slice(0, 20); // Keep last 20
      localStorage.setItem('viral_prediction_history', JSON.stringify(updated));
      return updated;
    });
  }, [newEntry]);

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('viral_prediction_history');
  };

  const getScoreColor = (score) => {
    if (score >= 85) return '#ff6b35';
    if (score >= 60) return '#a855f7';
    if (score >= 40) return '#fbbf24';
    return '#ef4444';
  };

  const getVerdict = (score) => {
    if (score >= 85) return '🔥 VIRAL';
    if (score >= 60) return '⚡ LIKELY';
    if (score >= 40) return '🌊 BORDERLINE';
    return '❌ DEAD';
  };

  const formatTime = (timestamp) => {
    const d = new Date(timestamp);
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (history.length === 0) {
    return (
      <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
        <History size={32} color="#334155" style={{ margin: '0 auto 12px' }} />
        <p style={{ color: '#475569', fontSize: '0.85rem' }}>No predictions yet.</p>
        <p style={{ color: '#334155', fontSize: '0.75rem', marginTop: '4px' }}>Your history will appear here after your first prediction.</p>
      </div>
    );
  }

  return (
    <div className="glass-card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ padding: '8px', background: 'rgba(16, 185, 129, 0.15)', borderRadius: '10px' }}>
            <History size={20} color="#10b981" />
          </div>
          <div>
            <h3 style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '1rem' }}>Prediction History</h3>
            <p style={{ fontSize: '0.7rem', color: '#64748b' }}>{history.length} predictions saved</p>
          </div>
        </div>
        <button
          onClick={clearHistory}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem' }}
        >
          <Trash2 size={12} /> Clear
        </button>
      </div>

      <div style={{ maxHeight: '340px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0' }}>
        {history.map((entry, idx) => (
          <div key={entry.id || idx} style={{ display: 'flex', gap: '0' }}>
            {/* Timeline connector */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingRight: '16px' }}>
              <div style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: getScoreColor(entry.score),
                boxShadow: `0 0 8px ${getScoreColor(entry.score)}80`,
                flexShrink: 0,
                marginTop: '14px',
              }} />
              {idx < history.length - 1 && (
                <div style={{
                  width: '2px',
                  flex: 1,
                  background: 'linear-gradient(180deg, rgba(168,85,247,0.3), transparent)',
                  marginTop: '4px',
                  marginBottom: '4px',
                  minHeight: '24px',
                }} />
              )}
            </div>

            {/* Entry card */}
            <div
              onClick={() => onSelect && onSelect(entry)}
              style={{
                flex: 1,
                padding: '12px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '12px',
                marginBottom: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(168,85,247,0.07)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '20px',
                      background: `${getScoreColor(entry.score)}20`,
                      color: getScoreColor(entry.score),
                    }}>
                      {getVerdict(entry.score)}
                    </span>
                    <span style={{ fontSize: '0.65rem', color: '#475569' }}>{entry.platform}</span>
                  </div>
                  <p style={{
                    fontSize: '0.8rem',
                    color: '#94a3b8',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '200px',
                  }}>
                    {entry.text}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                    <Clock size={10} color="#334155" />
                    <span style={{ fontSize: '0.65rem', color: '#334155' }}>{formatTime(entry.timestamp)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    fontFamily: "'Orbitron', sans-serif",
                    fontSize: '1.4rem',
                    fontWeight: 900,
                    color: getScoreColor(entry.score),
                    textShadow: `0 0 10px ${getScoreColor(entry.score)}60`,
                  }}>
                    {entry.score}
                  </div>
                  <ChevronRight size={14} color="#334155" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PredictionHistoryTimeline;
