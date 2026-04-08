import React, { useEffect, useState, useRef } from 'react';

/**
 * ScoreTicker — Animated counter from 0 → final score, like a rocket launch.
 * Shows neon Orbitron font number with glow that intensifies as it nears the top.
 */
const ScoreTicker = ({ score, duration = 2000 }) => {
  const [displayScore, setDisplayScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const rafRef = useRef(null);

  useEffect(() => {
    if (score == null) return;
    setDisplayScore(0);
    setIsComplete(false);

    const start = performance.now();
    const targetScore = score;

    const animate = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Easing: easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.round(eased * targetScore);
      setDisplayScore(current);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayScore(targetScore);
        setIsComplete(true);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [score, duration]);

  const getGlowColor = () => {
    if (displayScore >= 85) return '#ff6b35';
    if (displayScore >= 60) return '#a855f7';
    if (displayScore >= 40) return '#fbbf24';
    return '#ef4444';
  };

  const glowColor = getGlowColor();

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        style={{
          fontFamily: "'Orbitron', sans-serif",
          fontSize: 'clamp(3.5rem, 8vw, 6rem)',
          fontWeight: 900,
          background: `linear-gradient(135deg, ${glowColor}, #a855f7, #ec4899)`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          filter: `drop-shadow(0 0 ${isComplete ? '30px' : '10px'} ${glowColor}80)`,
          transition: 'filter 0.5s ease',
          lineHeight: 1,
          letterSpacing: '-0.02em',
        }}
      >
        {String(displayScore).padStart(2, '0')}
      </div>
      <div
        style={{
          fontSize: '0.75rem',
          letterSpacing: '0.2em',
          color: 'rgba(148, 163, 184, 0.7)',
          fontFamily: "'Orbitron', sans-serif",
          textTransform: 'uppercase',
        }}
      >
        Virality Score
      </div>

      {/* Progress bar */}
      <div
        style={{
          width: '100%',
          height: '4px',
          background: 'rgba(255,255,255,0.07)',
          borderRadius: '2px',
          overflow: 'hidden',
          marginTop: '8px',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${displayScore}%`,
            background: `linear-gradient(90deg, ${glowColor}, #a855f7)`,
            borderRadius: '2px',
            transition: 'none',
            boxShadow: `0 0 10px ${glowColor}80`,
          }}
        />
      </div>
    </div>
  );
};

export default ScoreTicker;
