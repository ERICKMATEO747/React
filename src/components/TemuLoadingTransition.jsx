import React, { useState, useEffect } from 'react';
import '../styles/coupon-animations.css';

const TemuLoadingTransition = ({ onComplete }) => {
  const [loadingStage, setLoadingStage] = useState(0);
  const [showBurst, setShowBurst] = useState(false);

  useEffect(() => {
    const stages = [
      { delay: 0, stage: 0 },
      { delay: 800, stage: 1 },
      { delay: 1600, stage: 2 },
      { delay: 2400, stage: 3 },
    ];

    const timers = stages.map(({ delay, stage }) =>
      setTimeout(() => {
        setLoadingStage(stage);
        if (stage === 1) setShowBurst(true);
      }, delay)
    );

    const completeTimer = setTimeout(() => {
      onComplete && onComplete();
    }, 3000);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 flex items-center justify-center z-50">
      {/* Burst Effects */}
      {showBurst && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-4 h-4 bg-white rounded-full temu-loading-burst"
              style={{
                left: `${50 + Math.cos((i * 30) * Math.PI / 180) * 30}%`,
                top: `${50 + Math.sin((i * 30) * Math.PI / 180) * 30}%`,
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Main Loading Content */}
      <div className="text-center text-white">
        {/* Loading Icon */}
        <div className="relative mb-8">
          <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto temu-loading-burst">
            <div className="text-5xl animate-bounce">
              {loadingStage === 0 && '🎁'}
              {loadingStage === 1 && '✨'}
              {loadingStage === 2 && '🏆'}
              {loadingStage >= 3 && '🎉'}
            </div>
          </div>
          
          {/* Rotating Ring */}
          <div className="absolute inset-0 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
        </div>

        {/* Loading Text */}
        <div className="space-y-2">
          <h2 className="text-3xl font-black mb-2">
            {loadingStage === 0 && 'Cargando premios...'}
            {loadingStage === 1 && 'Preparando sorpresas...'}
            {loadingStage === 2 && 'Casi listo...'}
            {loadingStage >= 3 && '¡Listo para celebrar!'}
          </h2>
          
          <p className="text-white/80 text-lg font-medium">
            {loadingStage <= 1 && 'Estamos preparando algo especial para ti'}
            {loadingStage === 2 && 'Tus recompensas están esperándote'}
            {loadingStage >= 3 && 'Disfruta de tus premios ganados'}
          </p>
        </div>

        {/* Progress Dots */}
        <div className="flex justify-center space-x-2 mt-8">
          {[0, 1, 2, 3].map((stage) => (
            <div
              key={stage}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                loadingStage >= stage 
                  ? 'bg-white scale-110' 
                  : 'bg-white/30 scale-100'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default TemuLoadingTransition;