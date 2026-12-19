import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.getNotifications();
      if (res.success) {
        setNotifications(res.notifications || []);
        setUnreadCount(res.unreadCount || 0);
      }
    } catch (err) {
      console.warn('Could not load notifications:', err.message);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    let unsubNotifs = () => {};
    let activeUid = null;

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (!fbUser || fbUser.isAnonymous) {
        if (activeUid !== null) {
          unsubNotifs();
          unsubNotifs = () => {};
          activeUid = null;
        }
        return;
      }

      if (activeUid === fbUser.uid) return;
      unsubNotifs();
      activeUid = fbUser.uid;

      unsubNotifs = api.subscribeNotifications(
        fbUser.uid,
        ({ notifications: nextList, unreadCount: nextUnread }) => {
          setNotifications(nextList);
          setUnreadCount(nextUnread);
        },
        (err) => {
          console.warn('Could not load notifications:', err.message);
        }
      );
    });

    return () => {
      unsubAuth();
      unsubNotifs();
    };
  }, [isAuthenticated]);

  const markAsRead = useCallback(async (id) => {
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      console.error(err);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const contextValue = useMemo(
    () => ({
      notifications,
      unreadCount,
      refreshNotifications: fetchNotifications,
      markAsRead,
      markAllAsRead,
    }),
    [notifications, unreadCount, fetchNotifications, markAsRead, markAllAsRead]
  );

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
