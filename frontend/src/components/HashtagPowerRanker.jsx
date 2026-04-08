import React, { useState } from 'react';
import axios from 'axios';
import { Loader2, Hash, TrendingUp } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

/**
 * HashtagPowerRanker — Tests each hashtag individually via ML and ranks by predicted reach impact.
 */
const HashtagPowerRanker = ({ formData }) => {
  const [hashtags, setHashtags] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const extractHashtags = (text) => {
    return text.match(/#\w+/g) || [];
  };

  const handleRank = async () => {
    const tags = extractHashtags(hashtags.includes('#') ? hashtags : formData?.post_text || '');
    if (tags.length === 0) return;

    setLoading(true);
    setResults(null);

    try {
      const basePayload = {
        ...formData,
        post_text: formData?.post_text || 'Test content for virality analysis.',
      };

      // Run prediction with each hashtag isolated
      const baseScore = (await axios.post(`${API_BASE}/predict`, { ...basePayload, post_text: 'baseline test' })).data.virality_score;

      const tagScores = await Promise.all(
        tags.map(async (tag) => {
          const res = await axios.post(`${API_BASE}/predict`, {
            ...basePayload,
            post_text: `${tag} great content viral trending`,
          });
          return { tag, score: res.data.virality_score, lift: res.data.virality_score - baseScore };
        })
      );

      // Sort by lift descending
      tagScores.sort((a, b) => b.lift - a.lift);
      setResults(tagScores);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const getBarColor = (lift) => {
    if (lift > 10) return 'linear-gradient(90deg, #10b981, #06b6d4)';
    if (lift > 0) return 'linear-gradient(90deg, #a855f7, #6366f1)';
    if (lift > -10) return 'linear-gradient(90deg, #fbbf24, #f97316)';
    return 'linear-gradient(90deg, #ef4444, #991b1b)';
  };

  return (
    <div className="glass-card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
        <div style={{ padding: '8px', background: 'rgba(6, 182, 212, 0.15)', borderRadius: '10px' }}>
          <Hash size={20} color="#06b6d4" />
        </div>
        <div>
          <h3 style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '1rem' }}>Hashtag Power Ranker</h3>
          <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Ranks hashtags by predicted reach impact</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
        <input
          type="text"
          value={hashtags}
          onChange={e => setHashtags(e.target.value)}
          placeholder="#viral #trending #ai #content (or leave blank to use post hashtags)"
          className="neon-input"
          style={{ flex: 1, padding: '10px 14px', fontSize: '0.85rem' }}
          onKeyDown={e => e.key === 'Enter' && handleRank()}
        />
        <button
          onClick={handleRank}
          disabled={loading}
          style={{
            background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
            border: 'none',
            borderRadius: '10px',
            padding: '10px 16px',
            color: 'white',
            fontWeight: 700,
            cursor: 'pointer',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.85rem',
          }}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <TrendingUp size={16} />}
          Rank
        </button>
      </div>

      {results && results.length > 0 && (
        <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {results.map((item, idx) => (
            <div key={item.tag} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 14px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '10px',
            }}>
              <span style={{
                fontFamily: "'Orbitron', sans-serif",
                fontSize: '0.8rem',
                color: '#475569',
                minWidth: '20px',
              }}>#{idx + 1}</span>

              <span style={{ flex: '0 0 auto', color: '#a855f7', fontWeight: 700, minWidth: '90px', fontSize: '0.85rem' }}>
                {item.tag}
              </span>

              {/* Bar */}
              <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.07)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${Math.max(5, Math.min(100, 50 + item.lift * 2))}%`,
                  background: getBarColor(item.lift),
                  borderRadius: '4px',
                  transition: 'width 0.8s ease',
                }} />
              </div>

              <span style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                color: item.lift > 0 ? '#10b981' : item.lift < 0 ? '#ef4444' : '#64748b',
                minWidth: '50px',
                textAlign: 'right',
              }}>
                {item.lift > 0 ? '+' : ''}{item.lift} pts
              </span>
            </div>
          ))}
        </div>
      )}

      {results?.length === 0 && (
        <p style={{ color: '#64748b', fontSize: '0.8rem', textAlign: 'center', marginTop: '12px' }}>
          No hashtags found. Add them above or include them in your post.
        </p>
      )}
    </div>
  );
};

export default HashtagPowerRanker;
