import { useEffect, useCallback } from 'react';
import { useWebSocket } from './useWebSocket';
import { usePushNotifications } from './usePushNotifications';
import { getStoredAuth } from '../utils/auth';
import { 
  showSuccessToast, 
  showRewardToast, 
  showVisitToast, 
  showInfoToast 
} from '../../components/ToastContainer';

export const useNotifications = () => {
  const { token } = getStoredAuth();
  const webSocket = useWebSocket();
  const pushNotifications = usePushNotifications();

  // Handle WebSocket messages and show appropriate toasts
  const handleWebSocketMessage = useCallback((data) => {
    const { type, event_type, ...payload } = data;
    const eventType = type || event_type;

    switch (eventType) {
      case 'visit_registered':
        showVisitToast(
          '✅ Visita registrada',
          `Tu visita a ${payload.business_name} ha sido registrada exitosamente`,
          payload.progress_message ? {
            label: 'Ver progreso',
            onClick: () => {
              // Navigate to business detail or show progress
              window.dispatchEvent(new CustomEvent('showBusinessProgress', {
                detail: { businessId: payload.business_id }
              }));
            }
          } : null
        );
        break;

      case 'reward_redeemed':
        showRewardToast(
          '🎉 ¡Premio canjeado!',
          `Has canjeado: ${payload.reward_title}`,
          {
            label: 'Ver cupón',
            onClick: () => {
              window.dispatchEvent(new CustomEvent('showCoupon', {
                detail: { couponId: payload.coupon_id }
              }));
            }
          }
        );
        break;

      case 'new_round_started':
        showInfoToast(
          '🔄 Nueva ronda iniciada',
          `Puedes empezar a acumular visitas en ${payload.business_name}`,
          {
            label: 'Ver negocio',
            onClick: () => {
              window.dispatchEvent(new CustomEvent('showBusiness', {
                detail: { businessId: payload.business_id }
              }));
            }
          }
        );
        break;

      case 'coupon_available':
        showRewardToast(
          '🎁 ¡Cupón disponible!',
          `Tienes un nuevo cupón disponible en ${payload.business_name}`,
          {
            label: 'Reclamar',
            onClick: () => {
              window.dispatchEvent(new CustomEvent('claimCoupon', {
                detail: { businessId: payload.business_id }
              }));
            }
          }
        );
        break;

      case 'business_updated':
        showInfoToast(
          '📢 Actualización',
          payload.message || 'Un negocio ha actualizado su información',
          payload.business_id ? {
            label: 'Ver cambios',
            onClick: () => {
              window.dispatchEvent(new CustomEvent('showBusiness', {
                detail: { businessId: payload.business_id }
              }));
            }
          } : null
        );
        break;

      case 'system_notification':
        showInfoToast(
          payload.title || '📢 Notificación del sistema',
          payload.message,
          payload.action_url ? {
            label: payload.action_label || 'Ver más',
            onClick: () => {
              window.open(payload.action_url, '_blank');
            }
          } : null
        );
        break;

      default:
        console.log('Unhandled WebSocket message type:', eventType, data);
    }

    // Dispatch custom event for other components to listen
    window.dispatchEvent(new CustomEvent('notificationReceived', {
      detail: { eventType, data }
    }));

  }, []);

  // Set up WebSocket event listeners
  useEffect(() => {
    if (!webSocket.isConnected) return;

    const unsubscribers = [
      webSocket.addEventListener('visit_registered', handleWebSocketMessage),
      webSocket.addEventListener('reward_redeemed', handleWebSocketMessage),
      webSocket.addEventListener('new_round_started', handleWebSocketMessage),
      webSocket.addEventListener('system_notification', handleWebSocketMessage),
      webSocket.addEventListener('coupon_available', handleWebSocketMessage),
      webSocket.addEventListener('business_updated', handleWebSocketMessage)
    ];

    return () => {
      unsubscribers.forEach(unsubscribe => unsubscribe());
    };
  }, [webSocket.isConnected, webSocket.addEventListener, handleWebSocketMessage]);

  // Handle push notifications received while app is open
  useEffect(() => {
    const handlePushNotification = (event) => {
      const data = event.detail;
      
      // Show toast for push notification received while app is open
      showInfoToast(
        data.title || '🔔 Nueva notificación',
        data.body || data.message,
        data.url_action ? {
          label: 'Ver',
          onClick: () => {
            window.location.href = data.url_action;
          }
        } : null
      );
    };

    window.addEventListener('pushNotificationReceived', handlePushNotification);
    
    return () => {
      window.removeEventListener('pushNotificationReceived', handlePushNotification);
    };
  }, []);

  return {
    webSocket,
    pushNotifications,
    isConnected: webSocket.isConnected,
    connectionStatus: webSocket.connectionStatus,
    sendMessage: webSocket.sendMessage,
    checkAndShowNotificationModal: pushNotifications.checkAndShowModalAfterLogin
  };
};