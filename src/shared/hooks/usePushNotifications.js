import { useState, useEffect, useCallback } from 'react';

const NOTIFICATION_PERMISSION_KEY = 'flevo_notification_permission';
const NOTIFICATION_ASKED_KEY = 'flevo_notification_asked';
const NOTIFICATION_DENIED_TIME_KEY = 'flevo_notification_denied_time';

export const usePushNotifications = () => {
  const [permission, setPermission] = useState('default');
  const [subscription, setSubscription] = useState(null);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check if push notifications are supported
  useEffect(() => {
    const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    console.log('Push notification support check:', {
      serviceWorker: 'serviceWorker' in navigator,
      pushManager: 'PushManager' in window,
      notification: 'Notification' in window,
      isMobile,
      supported
    });
    
    setIsSupported(supported);
    
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  // Check if we should show the permission modal
  const checkShouldShowModal = () => {
    const hasAsked = localStorage.getItem(NOTIFICATION_ASKED_KEY);
    const deniedTime = localStorage.getItem(NOTIFICATION_DENIED_TIME_KEY);
    const currentTime = Date.now();
    const oneWeek = 7 * 24 * 60 * 60 * 1000; // 1 week in milliseconds

    // Don't show if already asked and denied recently (within a week)
    if (deniedTime && (currentTime - parseInt(deniedTime)) < oneWeek) {
      return;
    }

    // Show modal if never asked or enough time has passed
    if (!hasAsked || (deniedTime && (currentTime - parseInt(deniedTime)) >= oneWeek)) {
      setShowPermissionModal(true);
    }
  };

  // Register service worker
  const registerServiceWorker = async () => {
    if (!('serviceWorker' in navigator)) {
      throw new Error('Service Worker not supported');
    }

    try {
      const registration = await navigator.serviceWorker.register('/service-worker.js');
      console.log('Service Worker registered:', registration);
      return registration;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      throw error;
    }
  };

  // Get VAPID public key from API
  const getVapidPublicKey = async () => {
    try {
      const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
      const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
      
      const response = await fetch(`${baseUrl}/push/vapid-public-key`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch VAPID key');
      
      const data = await response.json();
      return data.publicKey || data.data?.publicKey;
    } catch (error) {
      console.error('Failed to get VAPID key:', error);
      throw error;
    }
  };

  // Subscribe to push notifications
  const subscribeToPush = async (registration) => {
    try {
      const vapidPublicKey = await getVapidPublicKey();
      
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: vapidPublicKey
      });

      console.log('Push subscription created:', subscription);
      return subscription;
    } catch (error) {
      console.error('Failed to subscribe to push:', error);
      throw error;
    }
  };

  // Send subscription to backend
  const sendSubscriptionToBackend = async (subscription) => {
    try {
      const token = localStorage.getItem('flevo_token') || sessionStorage.getItem('flevo_token');
      const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
      
      const response = await fetch(`${baseUrl}/push/subscribe`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          subscription: subscription.toJSON()
        })
      });
      
      if (!response.ok) throw new Error('Failed to send subscription');
      
      console.log('Subscription sent to backend');
    } catch (error) {
      console.error('Failed to send subscription to backend:', error);
      throw error;
    }
  };

  // Request permission and setup notifications
  const requestPermission = useCallback(async () => {
    const hasNotificationAPI = 'Notification' in window;
    
    if (!hasNotificationAPI) {
      console.log('Notification API not available');
      setShowPermissionModal(false);
      return { success: false, reason: 'Notifications not supported on this device' };
    }

    setIsLoading(true);
    
    try {
      // Request permission
      const permission = await Notification.requestPermission();
      setPermission(permission);
      
      localStorage.setItem(NOTIFICATION_ASKED_KEY, 'true');
      
      if (permission === 'granted') {
        console.log('Notification permission granted');
        
        // Only try to setup push notifications if fully supported
        if (isSupported) {
          try {
            // Register service worker
            const registration = await registerServiceWorker();
            
            // Subscribe to push notifications
            const pushSubscription = await subscribeToPush(registration);
            setSubscription(pushSubscription);
            
            // Send subscription to backend
            await sendSubscriptionToBackend(pushSubscription);
            
            console.log('Push notifications fully set up');
          } catch (pushError) {
            console.log('Push notifications setup failed, but basic notifications are available:', pushError);
          }
        }
        
        localStorage.setItem(NOTIFICATION_PERMISSION_KEY, 'granted');
        setShowPermissionModal(false);
        
        return { success: true, subscription: subscription };
      } else {
        localStorage.setItem(NOTIFICATION_PERMISSION_KEY, 'denied');
        localStorage.setItem(NOTIFICATION_DENIED_TIME_KEY, Date.now().toString());
        setShowPermissionModal(false);
        
        return { success: false, reason: 'Permission denied' };
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      localStorage.setItem(NOTIFICATION_PERMISSION_KEY, 'denied');
      localStorage.setItem(NOTIFICATION_DENIED_TIME_KEY, Date.now().toString());
      setShowPermissionModal(false);
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  }, [isSupported, subscription]);

  // Deny permission (close modal)
  const denyPermission = useCallback(() => {
    localStorage.setItem(NOTIFICATION_ASKED_KEY, 'true');
    localStorage.setItem(NOTIFICATION_DENIED_TIME_KEY, Date.now().toString());
    setShowPermissionModal(false);
  }, []);

  // Listen for messages from service worker
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    const handleMessage = (event) => {
      if (event.data?.type === 'PUSH_NOTIFICATION_RECEIVED') {
        // Handle real-time UI updates here
        console.log('Push notification received in app:', event.data);
        // You can dispatch custom events or call callbacks here
        window.dispatchEvent(new CustomEvent('pushNotificationReceived', {
          detail: event.data.data
        }));
      }
    };

    navigator.serviceWorker.addEventListener('message', handleMessage);
    
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleMessage);
    };
  }, []);

  // Function to check and show modal after login
  const checkAndShowModalAfterLogin = useCallback(() => {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const hasNotificationAPI = 'Notification' in window;
    
    console.log('checkAndShowModalAfterLogin called', {
      isSupported,
      hasNotificationAPI,
      isMobile,
      permission: hasNotificationAPI ? Notification.permission : 'not available',
      showPermissionModal
    });
    
    // Show modal if Notification API is available
    if (hasNotificationAPI) {
      if (Notification.permission === 'default') {
        console.log('Setting showPermissionModal to true - permission is default');
        setShowPermissionModal(true);
      } else if (Notification.permission === 'denied') {
        // For testing, allow showing modal again even if denied
        console.log('Permission was denied, but showing modal for testing');
        setShowPermissionModal(true);
      } else {
        console.log('Permission already granted:', Notification.permission);
      }
    } else {
      console.log('Notification API not available on this device');
    }
  }, [isSupported, showPermissionModal]);

  return {
    permission,
    subscription,
    showPermissionModal,
    isSupported,
    isLoading,
    requestPermission,
    denyPermission,
    setShowPermissionModal,
    checkAndShowModalAfterLogin
  };
};