import React, { useState, useEffect } from 'react';
import { Loader2, RadioTower, RefreshCw, TrendingUp } from 'lucide-react';

const ANTHROPIC_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

/**
 * TrendBriefing — Daily AI briefing on what's going viral per platform.
 * Cached for 1 hour in sessionStorage to avoid API rate limits.
 */
const TrendBriefing = ({ platform = 'all' }) => {
  const [briefing, setBriefing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const CACHE_KEY = 'viral_trend_briefing';
  const CACHE_TTL = 3600000; // 1 hour

  const staticTrends = {
    Twitter: [
      { topic: '#AIAgents', momentum: 94, description: 'Autonomous AI workflows dominating tech discourse' },
      { topic: '#TariffWar', momentum: 88, description: 'Economic news driving massive engagement spikes' },
      { topic: '#VibeCoding', momentum: 82, description: 'Coding with AI pair programming going mainstream' },
    ],
    TikTok: [
      { topic: 'NPC Streaming', momentum: 91, description: 'Live streaming in NPC format driving millions of views' },
      { topic: 'Devious Lick', momentum: 85, description: 'Challenge content cycling back with new variations' },
      { topic: 'POV Content', momentum: 79, description: 'First-person perspective videos dominating FYP' },
    ],
    Instagram: [
      { topic: 'Soft Life', momentum: 88, description: 'Aesthetic minimalism and wellness content surging' },
      { topic: 'Day In My Life', momentum: 84, description: 'Authentic behind-the-scenes content outperforming polished posts' },
      { topic: 'Micro Reels', momentum: 78, description: 'Sub-15 second Reels getting 3x more reach' },
    ],
    YouTube: [
      { topic: 'Short Drama Series', momentum: 92, description: 'Multi-episode drama series in YouTube Shorts format' },
      { topic: 'AI Tool Reviews', momentum: 87, description: 'New AI tools get millions of views within 24 hours' },
      { topic: '10-Year Challenges', momentum: 76, description: 'Nostalgic comparison content resurging strongly' },
    ],
    LinkedIn: [
      { topic: 'Layoff Stories', momentum: 86, description: 'Authentic career journey posts generate maximum engagement' },
      { topic: 'AI in the Workplace', momentum: 89, description: 'Practical AI productivity content outperforms all niches' },
      { topic: 'Cold Outreach Fails', momentum: 74, description: 'Authentic failure stories earning massive relatability shares' },
    ],
  };

  const generateBriefing = async () => {
    setLoading(true);

    try {
      // Check cache
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < CACHE_TTL) {
          setBriefing(data);
          setLastUpdated(new Date(timestamp));
          setLoading(false);
          return;
        }
      }

      const platformKey = platform === 'all' ? 'Twitter' : platform;
      const trends = staticTrends[platformKey] || staticTrends.Twitter;

      if (!ANTHROPIC_KEY || ANTHROPIC_KEY === 'your_anthropic_claude_api_key_here') {
        await new Promise(r => setTimeout(r, 1000));
        const data = {
          platform: platformKey,
          date: new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
          headline: `${platformKey} is seeing a surge in authentic, AI-adjacent content today.`,
          trends,
          insight: `Content that combines personal storytelling with current events is 3x more likely to go viral on ${platformKey} right now.`,
          action: `Post in the next 2-4 hours to catch the current engagement window.`,
        };
        setBriefing(data);
        setLastUpdated(new Date());
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
        return;
      }

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 500,
          system: `Generate a daily viral trend briefing for ${platformKey}. Return JSON: {platform, date, headline, trends:[{topic, momentum:0-100, description}], insight, action}`,
          messages: [{ role: 'user', content: `What's trending virally on ${platformKey} today? Generate briefing JSON.` }],
        }),
      });

      const apiData = await response.json();
      const raw = apiData.content?.[0]?.text || '{}';
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const data = JSON.parse(jsonMatch[0]);
        setBriefing(data);
        setLastUpdated(new Date());
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
      }
    } catch {
      // Use static fallback
      const data = staticTrends[platform] ? { platform, trends: staticTrends[platform] } : null;
      setBriefing(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateBriefing();
  }, [platform]);

  return (
    <div className="glass-card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ padding: '8px', background: 'rgba(16, 185, 129, 0.15)', borderRadius: '10px' }}>
            <RadioTower size={20} color="#10b981" />
          </div>
          <div>
            <h3 style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '1rem' }}>Trend Briefing</h3>
            <p style={{ fontSize: '0.7rem', color: '#64748b' }}>
              {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : 'Daily AI briefing on viral trends'}
            </p>
          </div>
        </div>
        <button
          onClick={() => { sessionStorage.removeItem(CACHE_KEY); generateBriefing(); }}
          disabled={loading}
          style={{ background: 'none', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '8px', padding: '5px 10px', cursor: 'pointer', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem' }}
        >
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '20px 0' }}>
          <Loader2 size={20} color="#10b981" className="animate-spin" />
          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>Scanning trending topics...</span>
        </div>
      )}

      {briefing && !loading && (
        <div>
          {briefing.headline && (
            <div style={{
              background: 'rgba(16,185,129,0.07)',
              border: '1px solid rgba(16,185,129,0.15)',
              borderRadius: '10px',
              padding: '12px',
              marginBottom: '16px',
              fontSize: '0.85rem',
              color: '#94a3b8',
              lineHeight: 1.5,
            }}>
              📡 {briefing.headline}
            </div>
          )}

          {/* Trending topics */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
            {(briefing.trends || []).map((trend, idx) => (
              <div key={idx} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '10px',
              }}>
                <span style={{
                  fontFamily: "'Orbitron', sans-serif",
                  fontSize: '0.9rem',
                  fontWeight: 900,
                  color: '#16213e',
                  width: '24px',
                  height: '24px',
                  borderRadius: '6px',
                  background: `hsl(${120 + idx * 40}, 80%, 55%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.7rem',
                }}>#{idx + 1}</span>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: 700, color: '#10b981', fontSize: '0.85rem' }}>{trend.topic}</span>
                    <TrendingUp size={12} color="#10b981" />
                  </div>
                  <p style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {trend.description}
                  </p>
                </div>

                {/* Momentum bar */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#10b981' }}>{trend.momentum}</span>
                  <div style={{ width: '36px', height: '4px', background: 'rgba(255,255,255,0.07)', borderRadius: '2px' }}>
                    <div style={{ height: '100%', width: `${trend.momentum}%`, background: 'linear-gradient(90deg, #10b981, #06b6d4)', borderRadius: '2px' }} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {briefing.action && (
            <div style={{
              background: 'rgba(168,85,247,0.07)',
              border: '1px solid rgba(168,85,247,0.15)',
              borderRadius: '10px',
              padding: '10px 14px',
              fontSize: '0.8rem',
              color: '#a855f7',
              display: 'flex',
              gap: '8px',
            }}>
              ⚡ {briefing.action}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TrendBriefing;
