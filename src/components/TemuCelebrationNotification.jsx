import React, { useState, useEffect } from 'react';
import '../styles/coupon-animations.css';

const TemuCelebrationNotification = ({ business, onViewCoupon, onClose, showCarousel = false, currentIndex = 0, totalCount = 1, onNext, onPrevious }) => {
  const [showNotification, setShowNotification] = useState(true);
  const [showSparkles, setShowSparkles] = useState(false);

  useEffect(() => {
    // Mostrar sparkles después de la animación inicial
    const sparkleTimer = setTimeout(() => {
      setShowSparkles(true);
    }, 600);

    return () => {
      clearTimeout(sparkleTimer);
    };
  }, []);
  
  const handleClose = () => {
    setShowNotification(false);
    setTimeout(() => {
      onClose && onClose();
    }, 1000);
  };

  if (!showNotification) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
      {/* Sparkles Background */}
      {showSparkles && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className={`absolute w-2 h-2 bg-yellow-400 rounded-full temu-sparkle temu-sparkle-${(i % 5) + 1}`}
              style={{
                left: `${20 + (i * 10)}%`,
                top: `${30 + (i * 5)}%`,
              }}
            />
          ))}
        </div>
      )}

      {/* Main Notification */}
      <div className={`bg-white rounded-3xl max-w-sm w-full mx-4 overflow-hidden shadow-2xl ${
        showNotification ? 'temu-celebration-burst' : 'temu-fade-out'
      }`}>
        {/* Header with Confetti */}
        <div className="relative bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 p-6 text-center overflow-hidden">
          {/* Confetti Elements */}
          {showSparkles && (
            <>
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className={`absolute w-3 h-3 temu-confetti temu-confetti-${(i % 5) + 1}`}
                  style={{
                    left: `${10 + (i * 15)}%`,
                    top: '10px',
                    backgroundColor: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4'][i % 5],
                    borderRadius: i % 2 === 0 ? '50%' : '0',
                  }}
                />
              ))}
            </>
          )}
          
          <div className="relative z-10">
            <div className="text-6xl mb-2 animate-bounce">🎉</div>
            <h2 className="text-white font-black text-2xl mb-1 drop-shadow-lg">
              ¡FELICIDADES!
            </h2>
            <p className="text-white/90 font-medium text-sm">
              Tienes un premio disponible
            </p>
          </div>
        </div>

        {/* Business Info */}
        <div className="p-6 text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-yellow-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-4 temu-reward-pulse">
            <div className="text-3xl">🏆</div>
          </div>
          
          <h3 className="font-bold text-slate-900 text-lg mb-2">{business.name}</h3>
          <p className="text-slate-600 text-sm mb-6">
            ¡Has completado todas las visitas necesarias!
          </p>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={() => onViewCoupon && onViewCoupon(business.id)}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 rounded-2xl transition-all shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center space-x-2"
            >
              <div className="text-xl">🎁</div>
              <span>Ver mi premio</span>
            </button>
            
            {/* Carousel Controls */}
            {showCarousel && (
              <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-3">
                <button
                  onClick={onPrevious}
                  className="w-10 h-10 bg-white hover:bg-slate-100 rounded-full flex items-center justify-center shadow-sm transition-all"
                >
                  <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                
                <div className="flex items-center space-x-2">
                  <span className="text-slate-600 text-sm font-medium">
                    {currentIndex + 1} de {totalCount} premios
                  </span>
                  <div className="flex space-x-1">
                    {[...Array(totalCount)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full transition-all ${
                          i === currentIndex ? 'bg-green-500' : 'bg-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                
                <button
                  onClick={onNext}
                  className="w-10 h-10 bg-white hover:bg-slate-100 rounded-full flex items-center justify-center shadow-sm transition-all"
                >
                  <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}
            
            <button
              onClick={handleClose}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3 rounded-2xl transition-all"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemuCelebrationNotification;