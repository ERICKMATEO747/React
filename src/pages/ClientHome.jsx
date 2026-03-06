import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ModernHome from './ModernHome';
import { useNotifications } from '../shared/hooks/useNotifications';
import PushNotificationModal from '../components/PushNotificationModal';
import MobileDebugLogger from '../components/MobileDebugLogger';

const ClientHome = () => {
  const navigate = useNavigate();
  const [notificationModalShown, setNotificationModalShown] = useState(false);
  const notifications = useNotifications();
  
  // Get user from localStorage
  const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
  const user = JSON.parse(localStorage.getItem('flevo_user') || sessionStorage.getItem('flevo_user') || 'null');
  const isAuthenticated = !!token && !!user;

  useEffect(() => {
    // Redirect if not authenticated
    if (!isAuthenticated || !token) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, token, navigate]);

  // Show notification modal after login
  useEffect(() => {
    console.log('ClientHome useEffect triggered', {
      user: !!user,
      hasFunction: !!notifications.checkAndShowNotificationModal,
      notificationModalShown,
      notificationPermission: typeof Notification !== 'undefined' ? Notification.permission : 'undefined'
    });
    
    if (user && notifications.checkAndShowNotificationModal && !notificationModalShown) {
      console.log('User logged in, will check notification modal in 2 seconds...');
      setNotificationModalShown(true);
      
      // Delay to ensure the app is fully loaded
      const timer = setTimeout(() => {
        console.log('Calling checkAndShowNotificationModal now...');
        notifications.checkAndShowNotificationModal();
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [user, notifications.checkAndShowNotificationModal, notificationModalShown]);

  const handleLogout = () => {
    localStorage.removeItem('flevo_token');
    localStorage.removeItem('flevo_user');
    sessionStorage.removeItem('flevo_token');
    sessionStorage.removeItem('flevo_user');
    navigate('/', { replace: true });
  };

  const handleProfile = () => {
    // TODO: Implement profile page
    console.log('Profile clicked');
  };

  const handleShowHelp = () => {
    // TODO: Implement help
    console.log('Help clicked');
  };

  if (!isAuthenticated || !token) {
    return null;
  }

  return (
    <>
      <ModernHome
        user={user}
        onLogout={handleLogout}
        onProfile={handleProfile}
        onShowHelp={handleShowHelp}
      />
      <PushNotificationModal 
        isOpen={notifications.pushNotifications.showPermissionModal}
        onAccept={() => {
          console.log('Modal accept clicked');
          notifications.pushNotifications.requestPermission();
        }}
        onDeny={() => {
          console.log('Modal deny clicked');
          notifications.pushNotifications.denyPermission();
        }}
        isLoading={notifications.pushNotifications.isLoading}
      />
      <MobileDebugLogger />
    </>
  );
};

export default ClientHome;