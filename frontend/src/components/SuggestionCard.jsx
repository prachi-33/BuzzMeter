import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export const SuggestionCard = ({ suggestion }) => {
  const parts = suggestion.message ? suggestion.message.split('→') : [suggestion.message, ''];
  const problem = parts[0]?.trim();
  const fix = parts[1]?.trim();

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 16px',
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '12px',
      transition: 'all 0.25s',
      cursor: 'default',
      gap: '12px',
    }}
    onMouseEnter={e => {
      e.currentTarget.style.background = 'rgba(168,85,247,0.07)';
      e.currentTarget.style.borderColor = 'rgba(168,85,247,0.2)';
    }}
    onMouseLeave={e => {
      e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
    }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, color: '#e2e8f0', fontSize: '0.875rem', marginBottom: '3px' }}>
          {problem}
        </div>
        {fix && (
          <div style={{ fontSize: '0.75rem', color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            → {fix}
          </div>
        )}
        <div style={{ fontSize: '0.68rem', color: '#334155', marginTop: '3px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {suggestion.feature?.replace(/_/g, ' ')}
        </div>
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        background: 'rgba(16, 185, 129, 0.1)',
        border: '1px solid rgba(16, 185, 129, 0.2)',
        color: '#10b981',
        fontWeight: 800,
        padding: '5px 12px',
        borderRadius: '20px',
        fontSize: '0.8rem',
        flexShrink: 0,
        whiteSpace: 'nowrap',
      }}>
        <ArrowUpRight size={14} strokeWidth={3} />
        +{suggestion.score_improvement}%
      </div>
    </div>
  );
};
