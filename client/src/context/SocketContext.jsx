import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { io } from 'socket.io-client';
import api from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token, isAuthenticated, updateWalletBalance, setProviderProfile } = useAuth();
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [liveToast, setLiveToast] = useState(null);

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
      setNotifications(data.notifications || []);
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
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setIsConnected(false);
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    fetchNotifications();

    const socket = io('/', {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('notification:new', (notif) => {
      setNotifications((prev) => {
        if (prev.some((n) => n._id === notif._id)) return prev;
        return [notif, ...prev];
      });
      setUnreadCount((c) => c + 1);
      showToast(notif.title, notif.message);
    });

    socket.on('booking:status_updated', (booking) => {
      bookingListenersRef.current.forEach((cb) => cb(booking));
    });

    socket.on('booking:created', (booking) => {
      bookingListenersRef.current.forEach((cb) => cb(booking));
    });

    socket.on('job:new', (booking) => {
      jobListenersRef.current.forEach((cb) => cb(booking));
    });

    socket.on('provider:verification_updated', (profile) => {
      setProviderProfile((curr) =>
        curr && curr._id === profile._id ? profile : curr
      );
    });

    socket.on('wallet:payment_completed', ({ walletBalance }) => {
      if (typeof walletBalance === 'number') {
        updateWalletBalance(walletBalance);
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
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
    <SocketContext.Provider
      value={{
        isConnected,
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
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) {
    throw new Error('useSocket must be used inside SocketProvider');
  }
  return ctx;
}
