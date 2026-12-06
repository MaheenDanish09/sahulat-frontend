import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import api from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

const RealtimeContext = createContext(null);

export function RealtimeProvider({ children }) {
  const { token, isAuthenticated, updateWalletBalance, setProviderProfile } = useAuth();
  const [isPolling, setIsPolling] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [liveToast, setLiveToast] = useState(null);

  const notificationIdsRef = useRef(new Set());
  const bookingListenersRef = useRef(new Set());
  const jobListenersRef = useRef(new Set());

  const showToast = useCallback((title, message) => {
    setLiveToast({ id: Date.now(), title, message });
    setTimeout(() => {
      setLiveToast((curr) => (curr && Date.now() - curr.id >= 4800 ? null : curr));
    }, 5000);
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const { data } = await api.get('/notifications');
      const nextNotifications = data.notifications || [];
      notificationIdsRef.current = new Set(
        nextNotifications.map((notification) => notification._id)
      );
      setNotifications(nextNotifications);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Ignore transient fetch errors
    }
  }, [isAuthenticated]);

  const markAsRead = useCallback(async (notificationId) => {
    try {
      await api.patch(`/notifications/${notificationId}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notificationId ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Ignore
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setIsPolling(false);
      setNotifications([]);
      setUnreadCount(0);
      notificationIdsRef.current.clear();
      return;
    }

    let stopped = false;
    let cursor;
    let timer;
    let controller;
    let failures = 0;
    let pollInFlight = false;

    const handleEvent = ({ event, data }) => {
      if (event === 'notification:new') {
        if (notificationIdsRef.current.has(data._id)) return;
        notificationIdsRef.current.add(data._id);
        setNotifications((prev) => [data, ...prev]);
        setUnreadCount((count) => count + 1);
        showToast(data.title, data.message);
      } else if (
        event === 'booking:status_updated' ||
        event === 'booking:created'
      ) {
        bookingListenersRef.current.forEach((listener) => listener(data));
      } else if (event === 'job:new') {
        jobListenersRef.current.forEach((listener) => listener(data));
      } else if (event === 'provider:verification_updated') {
        setProviderProfile((current) =>
          current && current._id === data._id ? data : current
        );
      } else if (event === 'wallet:payment_completed') {
        if (typeof data.walletBalance === 'number') {
          updateWalletBalance(data.walletBalance);
        }
      }
    };

    const schedulePoll = (delay) => {
      if (!stopped) timer = setTimeout(poll, delay);
    };

    const poll = async () => {
      if (stopped || pollInFlight) return;
      if (document.visibilityState === 'hidden') {
        schedulePoll(30000);
        return;
      }

      pollInFlight = true;
      controller = new AbortController();
      try {
        const { data } = await api.get('/events', {
          params: cursor === undefined ? undefined : { after: cursor },
          signal: controller.signal,
        });
        if (stopped) return;
        cursor = data.cursor;
        data.events.forEach(handleEvent);
        setIsPolling(true);
        failures = 0;
        schedulePoll(data.events.length ? 1200 : 8000);
      } catch (error) {
        if (stopped || error.name === 'CanceledError') return;
        setIsPolling(false);
        failures += 1;
        schedulePoll(Math.min(30000, 2000 * 2 ** Math.min(failures - 1, 4)));
      } finally {
        pollInFlight = false;
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && !stopped) {
        clearTimeout(timer);
        poll();
      }
    };

    setIsPolling(false);
    fetchNotifications();
    poll();
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      stopped = true;
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [
    isAuthenticated,
    token,
    fetchNotifications,
    showToast,
    updateWalletBalance,
    setProviderProfile,
  ]);

  const subscribeBookingUpdates = useCallback((listener) => {
    bookingListenersRef.current.add(listener);
    return () => bookingListenersRef.current.delete(listener);
  }, []);

  const subscribeNewJobs = useCallback((listener) => {
    jobListenersRef.current.add(listener);
    return () => jobListenersRef.current.delete(listener);
  }, []);

  return (
    <RealtimeContext.Provider
      value={{
        isPolling,
        notifications,
        unreadCount,
        liveToast,
        dismissToast: () => setLiveToast(null),
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        subscribeBookingUpdates,
        subscribeNewJobs,
      }}
    >
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime() {
  const ctx = useContext(RealtimeContext);
  if (!ctx) {
    throw new Error('useRealtime must be used inside RealtimeProvider');
  }
  return ctx;
}
