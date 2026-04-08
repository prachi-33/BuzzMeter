import React, { useState } from 'react';
import { Loader2, Anchor, Copy, Check } from 'lucide-react';

const ANTHROPIC_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

/**
 * HookGenerator — Generates 5 viral opening hooks for content using Claude + heuristics.
 */
const HookGenerator = ({ originalText, platform }) => {
  const [hooks, setHooks] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const hookTemplates = [
    { type: '🔥 FOMO', template: `Nobody is talking about this ${platform} strategy...` },
    { type: '📊 Data', template: `87% of ${platform} creators fail because of this one mistake.` },
    { type: '❓ Question', template: `What if you could 10x your ${platform} reach without showing your face?` },
    { type: '🎯 Contrarian', template: `Stop doing what every ${platform} guru recommends. Here's why:` },
    { type: '💡 Story', template: `3 months ago I had 200 followers. Today I have 200K. Here's what changed:` },
  ];

  const generateHooks = async () => {
    setLoading(true);
    setHooks(null);

    try {
      if (!ANTHROPIC_KEY || ANTHROPIC_KEY === 'your_anthropic_claude_api_key_here') {
        await new Promise(r => setTimeout(r, 1200));
        const topic = originalText?.split(' ').slice(0, 5).join(' ') || 'your content';
        setHooks([
          { type: '🔥 FOMO Hook', hook: `No one is telling you this about ${topic.toLowerCase()}...`, strategy: 'Creates curiosity + exclusivity' },
          { type: '📊 Statistic Hook', hook: `After analyzing 1,000 viral posts about ${topic.toLowerCase()}: here's the pattern.`, strategy: 'Authority + data-driven trust' },
          { type: '❓ Question Hook', hook: `What would you do if ${topic.toLowerCase()} suddenly stopped working for 30 days?`, strategy: 'Forces emotional engagement' },
          { type: '🎯 Contrarian Hook', hook: `Everyone says ${topic.toLowerCase()} matters. They're wrong — and here's proof.`, strategy: 'Disrupts expectations, earns clicks' },
          { type: '💡 Story Hook', hook: `I spent 6 months studying ${topic.toLowerCase()} so you don't have to. The results shocked me.`, strategy: 'Personal story + value promise' },
        ]);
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
          max_tokens: 800,
          system: `You are a viral content hook specialist. Generate 5 viral opening hooks for ${platform} content. Return ONLY a JSON array: [{type, hook, strategy}]. Each hook should be under 100 characters. Use these hook types: FOMO, Statistic, Question, Contrarian, Story.`,
          messages: [{ role: 'user', content: `Content topic: "${originalText}"\nPlatform: ${platform}\nGenerate 5 viral hooks as JSON array.` }],
        }),
      });

      const data = await response.json();
      const raw = data.content?.[0]?.text || '[]';
      const jsonMatch = raw.match(/\[[\s\S]*\]/);
      if (jsonMatch) setHooks(JSON.parse(jsonMatch[0]));
    } catch {
      setHooks(hookTemplates.map((h, i) => ({
        type: h.type,
        hook: h.template,
        strategy: 'Classic viral hook framework',
      })));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <div style={{ padding: '8px', background: 'rgba(6, 182, 212, 0.15)', borderRadius: '10px' }}>
          <Anchor size={20} color="#06b6d4" />
        </div>
        <div>
          <h3 style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '1rem' }}>Hook Generator</h3>
          <p style={{ fontSize: '0.75rem', color: '#64748b' }}>5 viral opening hooks for your content</p>
        </div>
      </div>

      <button
        onClick={generateHooks}
        disabled={loading}
        style={{
          width: '100%',
          background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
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
          marginBottom: hooks ? '16px' : 0,
        }}
      >
        {loading ? <Loader2 size={18} className="animate-spin" /> : <Anchor size={18} />}
        {loading ? 'Generating Hooks...' : 'Generate 5 Viral Hooks'}
      </button>

      {hooks && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {hooks.map((h, idx) => (
            <div key={idx} style={{
              background: 'rgba(6, 182, 212, 0.05)',
              border: '1px solid rgba(6, 182, 212, 0.15)',
              borderRadius: '12px',
              padding: '12px 14px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#06b6d4' }}>{h.type}</span>
                <button
                  onClick={() => copyToClipboard(h.hook, idx)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                >
                  {copiedIdx === idx ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                </button>
              </div>
              <p style={{ fontSize: '0.875rem', color: '#e2e8f0', lineHeight: 1.5, marginBottom: '6px', fontStyle: 'italic' }}>
                "{h.hook}"
              </p>
              <p style={{ fontSize: '0.7rem', color: '#64748b' }}>→ {h.strategy}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HookGenerator;
