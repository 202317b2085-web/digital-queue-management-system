import React, { createContext, useContext, useRef, useCallback } from 'react';

const RefreshContext = createContext(null);

export const RefreshProvider = ({ children }) => {
  // useRef to keep stable list across renders
  const handlersRef = useRef(new Set());

  const register = useCallback((fn) => {
    if (typeof fn === 'function') {
      handlersRef.current.add(fn);
    }
    return () => {
      handlersRef.current.delete(fn);
    };
  }, []);

  const triggerRefresh = useCallback(async () => {
    const handlers = Array.from(handlersRef.current);
    // call handlers in parallel and ignore errors
    await Promise.allSettled(handlers.map(h => h()));
  }, []);

  return (
    <RefreshContext.Provider value={{ register, triggerRefresh }}>
      {children}
    </RefreshContext.Provider>
  );
};

export const useRefresh = () => {
  const ctx = useContext(RefreshContext);
  if (!ctx) throw new Error('useRefresh must be used within RefreshProvider');
  return ctx;
};

export default RefreshContext;
