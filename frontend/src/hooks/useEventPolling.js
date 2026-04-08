import { useEffect, useRef, useCallback } from 'react';
import { eventsAPI } from '../utils/api';

/**
 * useEventPolling
 * Polls /api/events/last-updated every `interval` ms.
 * If the server timestamp is newer than what we last saw, calls `onRefresh`.
 */
const useEventPolling = (onRefresh, interval = 10000) => {
  const lastSeenRef = useRef(null);
  const timerRef    = useRef(null);

  const check = useCallback(async () => {
    try {
      const res = await eventsAPI.getLastUpdated();
      const serverTs = new Date(res.data.lastUpdated).getTime();
      if (lastSeenRef.current === null) {
        lastSeenRef.current = serverTs;
        return;
      }
      if (serverTs > lastSeenRef.current) {
        lastSeenRef.current = serverTs;
        onRefresh();
      }
    } catch { /* silent */ }
  }, [onRefresh]);

  useEffect(() => {
    check();
    timerRef.current = setInterval(check, interval);
    return () => clearInterval(timerRef.current);
  }, [check, interval]);
};

export default useEventPolling;
