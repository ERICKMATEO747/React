import React, { useState, useEffect, useCallback } from 'react';
import Toast from './Toast';

let toastId = 0;

const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  // Add toast function
  const addToast = useCallback((toastData) => {
    const id = ++toastId;
    const toast = {
      id,
      ...toastData,
      timestamp: Date.now()
    };

    setToasts(prev => [...prev, toast]);
    return id;
  }, []);

  // Remove toast function
  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  // Clear all toasts
  const clearToasts = useCallback(() => {
    setToasts([]);
  }, []);

  // Listen for global toast events
  useEffect(() => {
    const handleToastEvent = (event) => {
      addToast(event.detail);
    };

    window.addEventListener('showToast', handleToastEvent);
    
    return () => {
      window.removeEventListener('showToast', handleToastEvent);
    };
  }, [addToast]);

  // Expose functions globally
  useEffect(() => {
    window.showToast = (toastData) => {
      return addToast(toastData);
    };

    window.removeToast = removeToast;
    window.clearToasts = clearToasts;

    return () => {
      delete window.showToast;
      delete window.removeToast;
      delete window.clearToasts;
    };
  }, [addToast, removeToast, clearToasts]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          id={toast.id}
          type={toast.type}
          title={toast.title}
          message={toast.message}
          duration={toast.duration}
          action={toast.action}
          onClose={removeToast}
        />
      ))}
    </div>
  );
};

// Helper functions to show different types of toasts
export const showToast = (toastData) => {
  if (window.showToast) {
    return window.showToast(toastData);
  } else {
    // Fallback if ToastContainer is not mounted
    window.dispatchEvent(new CustomEvent('showToast', { detail: toastData }));
  }
};

export const showSuccessToast = (title, message, action) => {
  return showToast({ type: 'success', title, message, action });
};

export const showErrorToast = (title, message, action) => {
  return showToast({ type: 'error', title, message, action });
};

export const showWarningToast = (title, message, action) => {
  return showToast({ type: 'warning', title, message, action });
};

export const showInfoToast = (title, message, action) => {
  return showToast({ type: 'info', title, message, action });
};

export const showRewardToast = (title, message, action) => {
  return showToast({ type: 'reward', title, message, action, duration: 8000 });
};

export const showVisitToast = (title, message, action) => {
  return showToast({ type: 'visit', title, message, action });
};

export default ToastContainer;