import { useEffect, useCallback } from 'react';
import { wsService } from '../services/websocketService';

export const useWebSocket = (topic, onMessage) => {
  useEffect(() => {
    // If no topic or no handler provided, do nothing.
    if (!topic || typeof onMessage !== 'function') {
      return undefined;
    }

    let mounted = true;

    const ensureConnectedAndSubscribe = async () => {
      try {
        if (!wsService.isConnected()) {
          await wsService.connect();
        }

        if (mounted) {
          wsService.subscribe(topic, onMessage);
        }
      } catch (err) {
        // connection failed — log but don't throw so the app doesn't crash
        // The websocketService already logs detailed errors.
        // Optionally, apps can show notifications via their own hooks.
        // eslint-disable-next-line no-console
        console.warn('WebSocket connection/subscription failed for', topic, err.message || err);
      }
    };

    ensureConnectedAndSubscribe();

    return () => {
      mounted = false;
      try {
        wsService.unsubscribe(topic);
      } catch (e) {
        // ignore unsubscribe errors during unmount
      }
    };
  }, [topic, onMessage]);
};