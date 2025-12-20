import React, { createContext, useContext } from 'react';
import useQueueStatus from '../hooks/useQueueStatus';
import { useRefresh } from './RefreshContext';
import { useEffect } from 'react';

const QueueContext = createContext();

export const QueueProvider = ({ children }) => {
  const { queues, loading, refresh } = useQueueStatus();
  // register global refresh
  const { register } = useRefresh();
  useEffect(() => {
    if (refresh) {
      const unregister = register(refresh);
      return () => unregister();
    }
    return undefined;
  }, [register, refresh]);

  return (
    <QueueContext.Provider value={{ queues, loading, refresh }}>
      {children}
    </QueueContext.Provider>
  );
};

export const useQueue = () => useContext(QueueContext);

export default QueueContext;
