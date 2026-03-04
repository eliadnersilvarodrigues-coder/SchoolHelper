import React from 'react';

const CONFETTI_COUNT = 150;
const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444'];

const Confetti: React.FC = () => {
  const confettiPieces = Array.from({ length: CONFETTI_COUNT }).map((_, i) => {
    const style: React.CSSProperties = {
      left: `${Math.random() * 100}%`,
      backgroundColor: COLORS[Math.floor(Math.random() * COLORS.length)],
      animation: `fall ${Math.random() * 2 + 3}s linear ${Math.random() * 2}s forwards`,
      transform: `rotate(${Math.random() * 360}deg)`,
      width: `${Math.random() * 8 + 6}px`,
      height: `${Math.random() * 6 + 4}px`,
      opacity: Math.random() + 0.5,
      position: 'fixed',
      top: '-10vh',
      zIndex: 1000,
    };
    return <div key={i} className="rounded-sm" style={style} />;
  });

  return <div className="fixed inset-0 pointer-events-none">{confettiPieces}</div>;
};

export default Confetti;