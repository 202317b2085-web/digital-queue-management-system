import React, { createContext, useState, useCallback } from 'react';

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  // Safe stringify that handles circular refs, Errors and truncates long output
  const safeStringify = (obj, maxLen = 400) => {
    const cache = new Set();
    const replacer = (key, value) => {
      if (typeof value === 'function') return `[Function: ${value.name || 'anonymous'}]`;
      if (typeof value === 'symbol') return value.toString();
      if (value instanceof Error) return { message: value.message, stack: value.stack };
      if (value && typeof value === 'object') {
        if (cache.has(value)) return '[Circular]';
        cache.add(value);
      }
      return value;
    };

    try {
      let str = JSON.stringify(obj, replacer, 2);
      if (typeof str === 'string') {
        return str.length > maxLen ? str.slice(0, maxLen - 3) + '...' : str;
      }
    } catch (e) {
      try {
        if (obj && typeof obj === 'object') {
          const keys = Object.keys(obj).slice(0, 10);
          const parts = keys.map((k) => `${k}: ${String(obj[k])}`);
          const s = `{ ${parts.join(', ')} }`;
          return s.length > maxLen ? s.slice(0, maxLen - 3) + '...' : s;
        }
        return String(obj).slice(0, maxLen);
      } catch (ee) {
        return '[object]';
      }
    }
    return String(obj).slice(0, maxLen);
  };

  const normalizeMessage = (message) => {
    if (message == null) return '';
    // axios error shape: error.response?.data or error.response?.data?.message
    try {
      if (typeof message === 'string') return message;
      if (message instanceof Error) return message.message || safeStringify(message);
      if (message?.response) {
        const resp = message.response;
        if (resp.data) {
          if (typeof resp.data === 'string') return resp.data;
          if (resp.data.message && typeof resp.data.message === 'string') return resp.data.message;
          // resp.data might be an object; try common fields then stringify
          if (typeof resp.data === 'object') {
            if (resp.data.error && typeof resp.data.error === 'string') return resp.data.error;
            if (resp.data.msg && typeof resp.data.msg === 'string') return resp.data.msg;
            return safeStringify(resp.data);
          }
          return String(resp.data);
        }
        if (resp.statusText) return `${resp.status} ${resp.statusText}`;
      }
      if (message?.message && typeof message.message === 'string') return message.message;
      if (message?.error && typeof message.error === 'string') return message.error;
      // Fallback: stringify the object safely
      return safeStringify(message);
    } catch (e) {
      return safeStringify(message);
    }
  };

  const showNotification = useCallback((message, type = 'info', duration = 5000) => {
    const id = Date.now();
    const displayMessage = normalizeMessage(message);

    setNotifications((prev) => [...prev, { id, message: displayMessage, type }]);

    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, duration);
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, showNotification }}>
      {children}

      {/* Simple toast container (top-right) */}
      <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 9999 }} aria-live="polite">
        {notifications.map((n) => (
          <div
            key={n.id}
            role="status"
            style={{
              marginBottom: 8,
              padding: '10px 14px',
              minWidth: 220,
              borderRadius: 8,
              color: '#fff',
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
              background: n.type === 'success' ? '#16a34a' : n.type === 'error' ? '#dc2626' : '#2563eb'
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{n.type.toUpperCase()}</div>
            <div style={{ fontSize: 13 }}>{n.message}</div>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};