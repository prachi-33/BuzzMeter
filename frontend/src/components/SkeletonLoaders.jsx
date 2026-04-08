import React from 'react';

/**
 * SkeletonLoaders — Futuristic shimmer loaders while ML + LLM process.
 */

export const SkeletonCard = ({ height = '80px', width = '100%', borderRadius = '12px' }) => (
  <div
    className="skeleton"
    style={{ height, width, borderRadius, minHeight: height }}
  />
);

export const SkeletonResultPage = () => (
  <div style={{
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '80px 24px 40px',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
  }}>
    {/* Left column */}
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
        <SkeletonCard height="20px" width="60%" />
        <SkeletonCard height="120px" width="120px" borderRadius="50%" />
        <SkeletonCard height="50px" width="80%" />
        <SkeletonCard height="40px" width="100%" />
        <SkeletonCard height="44px" width="100%" />
      </div>
      <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <SkeletonCard height="20px" width="50%" />
        <SkeletonCard height="200px" />
      </div>
    </div>

    {/* Right column */}
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <SkeletonCard height="20px" width="60%" />
        {[1,2,3,4,5].map(i => (
          <SkeletonCard key={i} height="36px" />
        ))}
      </div>
      <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <SkeletonCard height="20px" width="40%" />
        {[1,2,3].map(i => (
          <SkeletonCard key={i} height="72px" />
        ))}
      </div>
    </div>
  </div>
);

export const SkeletonChatMessage = () => (
  <div style={{ display: 'flex', gap: '8px', padding: '8px 0' }}>
    <SkeletonCard height="32px" width="32px" borderRadius="50%" />
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <SkeletonCard height="14px" width="80%" />
      <SkeletonCard height="14px" width="60%" />
    </div>
  </div>
);

export default SkeletonCard;
