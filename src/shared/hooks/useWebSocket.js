import { useState, useEffect, useRef, useCallback } from 'react';
import { getStoredAuth } from '../utils/auth';
import { API_CONFIG } from '../constants/config';

const WEBSOCKET_URL = API_CONFIG.WS_URL;
const MAX_RECONNECT_ATTEMPTS = 5;
const INITIAL_RECONNECT_DELAY = 1000; // 1 second

export const useWebSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected'); // disconnected, connecting, connected, error
  const [lastMessage, setLastMessage] = useState(null);
  const [error, setError] = useState(null);

  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectDelayRef = useRef(INITIAL_RECONNECT_DELAY);
  const isManuallyClosedRef = useRef(false);

  // Event listeners
  const eventListenersRef = useRef({
    visit_registered: [],
    reward_redeemed: [],
    new_round_started: [],
    system_notification: [],
    coupon_available: [],
    business_updated: []
  });

  // Connect to WebSocket
  const connect = useCallback(() => {
    const { token, user } = getStoredAuth();
    
    if (!token || !user) {
      console.log('No auth token available for WebSocket connection');
      return;
    }

    if (wsRef.current?.readyState === WebSocket.CONNECTING || 
        wsRef.current?.readyState === WebSocket.OPEN) {
      return; // Already connecting or connected
    }

    setConnectionStatus('connecting');
    setError(null);
    isManuallyClosedRef.current = false;

    try {
      const wsUrl = `${WEBSOCKET_URL}?token=${encodeURIComponent(token)}&user_id=${user.id}`;
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        setConnectionStatus('connected');
        setError(null);
        reconnectAttemptsRef.current = 0;
        reconnectDelayRef.current = INITIAL_RECONNECT_DELAY;
      };

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('WebSocket message received:', data);
          
          setLastMessage(data);
          
          // Trigger event listeners
          const eventType = data.type || data.event_type;
          if (eventType && eventListenersRef.current[eventType]) {
            eventListenersRef.current[eventType].forEach(callback => {
              try {
                callback(data);
              } catch (error) {
                console.error('Error in WebSocket event listener:', error);
              }
            });
          }

          // Dispatch custom event for global listeners
          window.dispatchEvent(new CustomEvent('websocketMessage', {
            detail: data
          }));

        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      wsRef.current.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason);
        setIsConnected(false);
        setConnectionStatus('disconnected');

        // Only attempt to reconnect if not manually closed
        if (!isManuallyClosedRef.current && reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
          scheduleReconnect();
        } else if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
          setError('Max reconnection attempts reached');
          setConnectionStatus('error');
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError('Connection error');
        setConnectionStatus('error');
      };

    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
      setError(error.message);
      setConnectionStatus('error');
    }
  }, []);

  // Schedule reconnection with exponential backoff
  const scheduleReconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    reconnectAttemptsRef.current += 1;
    const delay = Math.min(reconnectDelayRef.current * Math.pow(2, reconnectAttemptsRef.current - 1), 30000);
    
    console.log(`Scheduling WebSocket reconnection attempt ${reconnectAttemptsRef.current} in ${delay}ms`);
    
    reconnectTimeoutRef.current = setTimeout(() => {
      connect();
    }, delay);
  }, [connect]);

  // Disconnect WebSocket
  const disconnect = useCallback(() => {
    isManuallyClosedRef.current = true;
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close(1000, 'Manual disconnect');
      wsRef.current = null;
    }

    setIsConnected(false);
    setConnectionStatus('disconnected');
    setError(null);
  }, []);

  // Send message
  const sendMessage = useCallback((message) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
      return true;
    } else {
      console.warn('WebSocket not connected, cannot send message');
      return false;
    }
  }, []);

  // Add event listener
  const addEventListener = useCallback((eventType, callback) => {
    if (!eventListenersRef.current[eventType]) {
      eventListenersRef.current[eventType] = [];
    }
    eventListenersRef.current[eventType].push(callback);

    // Return cleanup function
    return () => {
      eventListenersRef.current[eventType] = eventListenersRef.current[eventType].filter(
        cb => cb !== callback
      );
    };
  }, []);

  // Initialize connection only when auth is available
  useEffect(() => {
    // Temporarily disable WebSocket connections
    console.log('WebSocket connections temporarily disabled');
    return () => {
      disconnect();
    };
  }, [disconnect]);

  // Listen for auth changes - disabled
  useEffect(() => {
    // WebSocket auth change listeners temporarily disabled
    return () => {};
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  return {
    isConnected,
    connectionStatus,
    lastMessage,
    error,
    connect,
    disconnect,
    sendMessage,
    addEventListener
  };
};