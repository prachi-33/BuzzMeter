import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const ANTHROPIC_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

/**
 * ChatDrawer — Slide-in AI chatbot powered by Claude.
 * Has memory of prediction context and virality strategy knowledge.
 */
const ChatDrawer = ({ isOpen, onClose, predictionData, formData }) => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "👋 Hey! I'm your **Viral AI Coach** powered by Claude. I have full context of your latest prediction results.\n\nAsk me anything — *'Why is my score low?'*, *'How do I improve my hooks?'*, *'What's trending now?'* — I've got you! 🚀",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const buildSystemPrompt = () => {
    const contextBlock = predictionData
      ? `
CURRENT PREDICTION CONTEXT:
- Platform: ${formData?.platform || 'Unknown'}
- Virality Score: ${predictionData.virality_score}/100
- Confidence: ${predictionData.confidence}
- Post text (excerpt): "${(formData?.post_text || '').slice(0, 200)}..."
- Top SHAP features: ${JSON.stringify(predictionData.shap_features?.slice(0, 3) || [])}
- Follower count: ${formData?.follower_count || 'Unknown'}
- Content type: ${formData?.content_type || 'Unknown'}
`
      : 'No prediction has been run yet.';

    return `You are the Viral AI Coach — an expert assistant specializing in social media virality, content strategy, and engagement optimization. You have deep knowledge of:
- Platform algorithms (YouTube, TikTok, Instagram, Twitter/X, LinkedIn)
- Viral content psychology and hook frameworks
- Hashtag strategies and trend analysis
- Copywriting formulas for maximum engagement
- ML-based virality prediction concepts

${contextBlock}

Always be:
1. Concise but insightful (3-5 sentences max unless asked for detail)
2. Specific to the user's platform and content type
3. Action-oriented with clear next steps
4. Use emojis sparingly but effectively

Format responses with markdown when helpful.`;
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      if (!ANTHROPIC_KEY || ANTHROPIC_KEY === 'your_anthropic_claude_api_key_here') {
        // Fallback: intelligent mock responses when no API key
        const mockResponses = [
          `Based on your **${predictionData?.virality_score || 'N/A'}/100** score on ${formData?.platform || 'your platform'}, the key lever to pull is improving your **opening hook**. The first 3 seconds (or 15 words) determine 80% of engagement. Try starting with a provocative question or a surprising statistic.`,
          `For ${formData?.platform || 'social media'}, the optimal posting strategy combines:\n- **Timing**: Post during peak hours (7-9am, 12-1pm, 7-9pm)\n- **Hashtags**: Use 3-5 high-relevance tags, not 30 generic ones\n- **Format**: ${formData?.content_type === 'video' ? 'Videos under 60 seconds get 35% more shares' : 'Add a visual to increase reach by 40%'}`,
          `Your content has **${(formData?.post_text?.split('#').length - 1) || 0} hashtags**. Research shows that quality beats quantity — replace broad hashtags like #viral with niche ones specific to your topic for better algorithmic distribution.`,
          `To boost your score above 80, focus on:\n1. **Emotional hook** in the first line\n2. **Clear call-to-action** at the end\n3. **Optimal length** for ${formData?.platform}: ${formData?.platform === 'Twitter' ? '70-100 chars' : formData?.platform === 'LinkedIn' ? '1,300-2,000 chars' : '150-300 chars'}`,
        ];
        
        await new Promise(r => setTimeout(r, 1200));
        const mockReply = mockResponses[Math.floor(Math.random() * mockResponses.length)];
        setMessages(prev => [...prev, { role: 'assistant', content: mockReply }]);
        return;
      }

      // Real Claude API call via Anthropic messages API
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20241022',
          max_tokens: 512,
          system: buildSystemPrompt(),
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) throw new Error('API error');
      const data = await response.json();
      const reply = data.content?.[0]?.text || 'Sorry, I could not generate a response.';
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '⚠️ Could not connect to Claude. Add your `VITE_ANTHROPIC_API_KEY` in the `.env` file to enable AI responses.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "Why is my score low?",
    "Generate 5 viral hooks",
    "Best time to post?",
    "Improve my hashtags",
  ];

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 4, 9, 0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 999,
          }}
        />
      )}

      {/* Drawer */}
      <div
        className={`chat-drawer ${isOpen ? 'open' : ''}`}
        style={{ zIndex: 1000 }}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid rgba(168, 85, 247, 0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(168, 85, 247, 0.05)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #a855f7, #ec4899)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(168, 85, 247, 0.4)',
            }}>
              <Sparkles size={20} color="white" />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '0.95rem' }}>Viral AI Coach</div>
              <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                {ANTHROPIC_KEY && ANTHROPIC_KEY !== 'your_anthropic_claude_api_key_here'
                  ? '● Powered by Claude 3.5'
                  : '● Demo mode (add API key)'
                }
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '8px',
              padding: '6px',
              cursor: 'pointer',
              color: '#94a3b8',
              display: 'flex',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Messages */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}>
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`chat-message-${msg.role === 'user' ? 'user' : 'ai'}`}
              style={{
                padding: '12px 16px',
                maxWidth: '90%',
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                {msg.role === 'assistant' && (
                  <Bot size={16} color="#a855f7" style={{ flexShrink: 0, marginTop: '2px' }} />
                )}
                <div style={{ fontSize: '0.85rem', color: '#e2e8f0', lineHeight: 1.6 }}>
                  <ReactMarkdown
                    components={{
                      p: ({ children }) => <p style={{ margin: '0 0 8px 0' }}>{children}</p>,
                      strong: ({ children }) => <strong style={{ color: '#a855f7' }}>{children}</strong>,
                      ul: ({ children }) => <ul style={{ paddingLeft: '16px', margin: '4px 0' }}>{children}</ul>,
                      li: ({ children }) => <li style={{ marginBottom: '4px' }}>{children}</li>,
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                </div>
                {msg.role === 'user' && (
                  <User size={16} color="#ec4899" style={{ flexShrink: 0, marginTop: '2px' }} />
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-message-ai" style={{ padding: '12px 16px', alignSelf: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bot size={16} color="#a855f7" />
                <Loader2 size={16} color="#a855f7" className="animate-spin" />
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        <div style={{
          padding: '8px 16px',
          display: 'flex',
          gap: '6px',
          overflowX: 'auto',
          borderTop: '1px solid rgba(255,255,255,0.04)',
        }}>
          {quickPrompts.map(prompt => (
            <button
              key={prompt}
              onClick={() => { setInput(prompt); }}
              style={{
                background: 'rgba(168, 85, 247, 0.08)',
                border: '1px solid rgba(168, 85, 247, 0.18)',
                borderRadius: '20px',
                padding: '5px 12px',
                color: '#a855f7',
                fontSize: '0.72rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                fontWeight: 600,
                transition: 'all 0.2s',
              }}
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input */}
        <div style={{
          padding: '16px',
          borderTop: '1px solid rgba(168, 85, 247, 0.1)',
          display: 'flex',
          gap: '10px',
        }}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Ask about virality strategy..."
            className="neon-input"
            style={{ flex: 1, padding: '10px 14px', fontSize: '0.875rem' }}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            style={{
              background: 'linear-gradient(135deg, #a855f7, #ec4899)',
              border: 'none',
              borderRadius: '10px',
              padding: '10px 14px',
              color: 'white',
              cursor: 'pointer',
              opacity: loading || !input.trim() ? 0.5 : 1,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </>
  );
};

export default ChatDrawer;
