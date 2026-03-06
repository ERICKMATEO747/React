import React, { useEffect, useState } from 'react';

const CelebrationAnimation = ({ show, type = 'confetti', onComplete }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        onComplete && onComplete();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
      {type === 'confetti' && (
        <>
          {/* Confetti particles */}
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 animate-bounce"
              style={{
                backgroundColor: ['#f59e0b', '#ef4444', '#10b981', '#3b82f6', '#8b5cf6'][i % 5],
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            />
          ))}
          
          {/* Central celebration message */}
          <div className="bg-white rounded-3xl p-8 shadow-2xl border-4 border-gold-400 animate-bounce">
            <div className="text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">¡Felicidades!</h2>
              <p className="text-slate-600">¡Has completado una ronda!</p>
            </div>
          </div>
        </>
      )}
      
      {type === 'fireworks' && (
        <>
          {/* Fireworks effect */}
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-4 h-4 rounded-full animate-ping"
              style={{
                backgroundColor: ['#fbbf24', '#f87171', '#34d399', '#60a5fa', '#a78bfa'][i % 5],
                left: `${20 + Math.random() * 60}%`,
                top: `${20 + Math.random() * 60}%`,
                animationDelay: `${Math.random() * 1}s`,
                animationDuration: `${1 + Math.random()}s`
              }}
            />
          ))}
          
          {/* Central message */}
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-3xl p-8 shadow-2xl animate-pulse">
            <div className="text-center">
              <div className="text-6xl mb-4">🎆</div>
              <h2 className="text-2xl font-bold mb-2">¡Increíble!</h2>
              <p>¡Premio reclamado exitosamente!</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CelebrationAnimation;