import { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';

export default function useQueueStatus(pollInterval = 0) {
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await adminService.getAllQueues();
        if (mounted) {
          setQueues(res.data || []);
          setLoading(false);
        }
      } catch (e) {
        console.error(e);
        setLoading(false);
      }
    };
    load();

    // Only poll if a positive interval is provided
    let id = null;
    if (pollInterval && pollInterval > 0) {
      id = setInterval(load, pollInterval);
    }

    return () => {
      mounted = false;
      if (id) clearInterval(id);
    };
  }, [pollInterval]);

  // expose manual refresh function too
  const refresh = async () => {
    try {
      setLoading(true);
      const res = await adminService.getAllQueues();
      setQueues(res.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return { queues, loading, refresh };
}
