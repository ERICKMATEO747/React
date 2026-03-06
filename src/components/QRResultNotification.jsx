import React, { useState, useEffect } from 'react';

const QRResultNotification = ({ show, type, message, onClose, autoClose = false, duration = 5000 }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      setTimeout(() => setIsAnimating(true), 50);
      
      if (autoClose) {
        const timer = setTimeout(() => {
          handleClose();
        }, duration);
        return () => clearTimeout(timer);
      }
    }
  }, [show, autoClose, duration]);

  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, 300);
  };

  if (!isVisible) return null;

  const isSuccess = type === 'success';
  
  return (
    <div className={`fixed top-4 left-4 right-4 z-50 transition-all duration-300 ${
      isAnimating ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
    }`}>
      <div className={`max-w-sm mx-auto rounded-2xl shadow-2xl border-2 overflow-hidden ${
        isSuccess 
          ? 'bg-green-50 border-green-200' 
          : 'bg-red-50 border-red-200'
      }`}>
        <div className="p-4">
          <div className="flex items-start space-x-3">
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
              isSuccess ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <span className="text-lg">
                {isSuccess ? '✅' : '❌'}
              </span>
            </div>
            
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${
                isSuccess ? 'text-green-800' : 'text-red-800'
              }`}>
                {message}
              </p>
            </div>
            
            <button
              onClick={handleClose}
              className={`flex-shrink-0 text-lg font-bold transition-colors ${
                isSuccess 
                  ? 'text-green-400 hover:text-green-600' 
                  : 'text-red-400 hover:text-red-600'
              }`}
            >
              ×
            </button>
          </div>
        </div>
        
        {/* Progress bar for auto-close */}
        {autoClose && (
          <div className={`h-1 ${isSuccess ? 'bg-green-200' : 'bg-red-200'}`}>
            <div 
              className={`h-full transition-all ease-linear ${
                isSuccess ? 'bg-green-500' : 'bg-red-500'
              }`}
              style={{ 
                width: isAnimating ? '0%' : '100%',
                transitionDuration: `${duration}ms`
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default QRResultNotification;