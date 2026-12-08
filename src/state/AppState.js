import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getToken, clearTokens } from '../services/api/client';
import * as authApi from '../services/api/auth';
import * as accountsApi from '../services/api/accounts';
import * as ipasApi from '../services/api/ipas';
import * as notificationsApi from '../services/api/notifications';
import * as devicesApi from '../services/api/devices';
import * as meApi from '../services/api/me';

const AppStateContext = createContext(null);

export function AppStateProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [ipas, setIpas] = useState([]);
  const [devices, setDevices] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [linkedAccounts, setLinkedAccounts] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadUserData = useCallback(async (userData) => {
    if (userData) {
      setUser({
        firstName: (userData.fullName || userData.full_name || '').split(' ')[0],
        fullName: userData.fullName || userData.full_name || '',
        fullNameAr: userData.fullNameAr || userData.full_name_ar || '',
        ipa: userData.defaultIpa || userData.default_ipa || '',
        mobile: userData.phone || '',
        email: userData.email || '',
        memberSince: userData.memberSince || userData.member_since || '',
        memberSinceAr: userData.memberSinceAr || userData.member_since_ar || '',
        verified: userData.verified ?? true,
      });
    }

    try {
      const [acctData, ipaData, notifData, deviceData] = await Promise.all([
        accountsApi.getAccounts().catch(() => null),
        ipasApi.getIPAs().catch(() => null),
        notificationsApi.getNotifications().catch(() => null),
        devicesApi.getDevices().catch(() => null),
      ]);

      if (acctData) {
        const accounts = (acctData.accounts || acctData || []).map(mapAccount);
        setLinkedAccounts(accounts);
      }
      if (ipaData) {
        const list = (Array.isArray(ipaData) ? ipaData : ipaData.data || []).map(mapIPA);
        setIpas(list);
      }
      if (notifData) {
        const list = (notifData.data || notifData || []).map(mapNotification);
        setNotifications(list);
      }
      if (deviceData) {
        const list = (Array.isArray(deviceData) ? deviceData : deviceData.data || []).map(mapDevice);
        setDevices(list);
      }
    } catch {
      // keep whatever data we have
    }
  }, []);

  const login = useCallback(async (loginData) => {
    setLoading(true);
    try {
      if (loginData?.user) await loadUserData(loginData.user);
      else await loadUserData(null);
      setIsLoggedIn(true);
    } finally {
      setLoading(false);
    }
  }, [loadUserData]);

  const logout = useCallback(async () => {
    await authApi.logout();
    setIsLoggedIn(false);
    setUser(null);
    setLinkedAccounts([]);
    setIpas([]);
    setNotifications([]);
    setDevices([]);
    setFavoriteIds(new Set());
  }, []);

  const refreshAccounts = useCallback(async () => {
    try {
      const data = await accountsApi.getAccounts();
      const accounts = (data.accounts || data || []).map(mapAccount);
      setLinkedAccounts(accounts);
    } catch { /* keep current */ }
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const data = await notificationsApi.getNotifications();
      const list = (data.data || data || []).map(mapNotification);
      setNotifications(list);
    } catch { /* keep current */ }
  }, []);

  const refreshIPAs = useCallback(async () => {
    try {
      const data = await ipasApi.getIPAs();
      const list = (Array.isArray(data) ? data : data.data || []).map(mapIPA);
      setIpas(list);
    } catch { /* keep current */ }
  }, []);

  const refreshDevices = useCallback(async () => {
    try {
      const data = await devicesApi.getDevices();
      const list = (Array.isArray(data) ? data : data.data || []).map(mapDevice);
      setDevices(list);
    } catch { /* keep current */ }
  }, []);

  const value = useMemo(() => {
    const unreadCount = notifications.filter((n) => !n.read).length;
    const defaultIPA = ipas.find((i) => i.isDefault) ?? ipas[0];
    const totalBalance = linkedAccounts.reduce((sum, a) => sum + (a.balance || 0), 0);

    return {
      isLoggedIn,
      loading,
      login,
      logout,

      user: user || { firstName: '', fullName: '', fullNameAr: '', ipa: '', mobile: '', email: '', memberSince: '', memberSinceAr: '', verified: false },
      linkedAccounts,
      totalBalance,
      refreshAccounts,

      addLinkedAccount: async (account) => {
        try {
          await accountsApi.linkAccount(account);
          await refreshAccounts();
        } catch (e) {
          throw e;
        }
      },
      accountExists: (fullNumber) => linkedAccounts.some((a) => a.fullNumber === fullNumber),

      notifications,
      unreadCount,
      refreshNotifications,
      markRead: async (id) => {
        setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
        notificationsApi.markRead(id).catch(() => {});
      },
      markAllRead: async () => {
        setNotifications((list) => list.map((n) => ({ ...n, read: true })));
        notificationsApi.markAllRead().catch(() => {});
      },
      removeNotification: async (id) => {
        setNotifications((list) => list.filter((n) => n.id !== id));
        notificationsApi.deleteNotification(id).catch(() => {});
      },

      ipas,
      defaultIPA,
      refreshIPAs,
      addIPA: async (address, accountId) => {
        const handle = address.replace(/@swiftflow$/i, '');
        await ipasApi.createIPA({ handle, accountId });
        await refreshIPAs();
      },
      setDefaultIPA: async (id) => {
        setIpas((list) => list.map((i) => ({ ...i, isDefault: i.id === id })));
        await ipasApi.setDefault(id).catch(() => {});
      },
      removeIPA: async (id) => {
        setIpas((list) => {
          const rest = list.filter((i) => i.id !== id);
          if (rest.length && !rest.some((i) => i.isDefault)) rest[0] = { ...rest[0], isDefault: true };
          return rest;
        });
        await ipasApi.deleteIPA(id).catch(() => {});
      },

      devices,
      refreshDevices,
      removeDevice: async (id) => {
        setDevices((list) => list.filter((d) => d.id !== id || d.current));
        await devicesApi.removeDevice(id).catch(() => {});
      },
      removeOtherDevices: async () => {
        setDevices((list) => list.filter((d) => d.current));
        await devicesApi.removeOtherDevices().catch(() => {});
      },

      favoriteIds,
      isFavorite: (id) => favoriteIds.has(id),
      toggleFavorite: (id) =>
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        }),
    };
  }, [isLoggedIn, loading, login, logout, user, notifications, ipas, devices, favoriteIds, linkedAccounts, refreshAccounts, refreshNotifications, refreshIPAs, refreshDevices]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export const useAppState = () => useContext(AppStateContext);

function mapAccount(a) {
  return {
    id: a.id,
    bank: a.bank_name || a.bank || '',
    name: a.name || a.account_name || `${a.bank_name || a.bank || ''} Account`,
    nameAr: a.name_ar || a.account_name_ar || a.name || '',
    number: a.masked_number || a.number || `•••• ${(a.account_number || '').slice(-4)}`,
    fullNumber: a.account_number || a.fullNumber || '',
    holder: a.holder_name || a.holder || '',
    type: a.account_type || a.type || 'Current',
    balance: parseFloat(a.balance) || 0,
    currency: a.currency || 'EGP',
    status: a.status || 'Active',
    linkedOn: a.linked_on || a.linkedOn || '',
    linkedOnAr: a.linked_on_ar || a.linkedOnAr || '',
    logo: (a.bank_short || a.logo || (a.bank_name || '').slice(0, 3)).toUpperCase(),
    logoBg: a.logo_bg || a.logoBg || '#EEEEEE',
    logoFg: a.logo_fg || a.logoFg || '#333333',
  };
}

function mapIPA(i) {
  return {
    id: i.id,
    address: i.address,
    accountId: i.account_id || i.accountId,
    isDefault: i.is_default ?? i.isDefault ?? false,
    createdAt: i.created_at || i.createdAt || '',
    createdAtAr: i.created_at_ar || i.createdAtAr || '',
  };
}

function mapNotification(n) {
  return {
    id: n.id,
    type: n.type,
    group: n.group || (isToday(n.created_at) ? 'Today' : 'Earlier'),
    read: n.read ?? n.is_read ?? false,
    title: n.title,
    titleAr: n.title_ar || n.titleAr || n.title,
    body: n.body,
    bodyAr: n.body_ar || n.bodyAr || n.body,
    time: n.time || formatTime(n.created_at),
    timeAr: n.time_ar || n.timeAr || n.time || '',
    link: n.link || null,
  };
}

function mapDevice(d) {
  return {
    id: d.id,
    name: d.name || d.device_name || 'Unknown Device',
    os: d.os || '',
    icon: d.icon || 'phone-portrait',
    location: d.location || '',
    locationAr: d.location_ar || d.locationAr || d.location || '',
    lastActive: d.last_active || d.lastActive || '',
    lastActiveAr: d.last_active_ar || d.lastActiveAr || '',
    addedOn: d.added_on || d.addedOn || '',
    addedOnAr: d.added_on_ar || d.addedOnAr || '',
    current: d.current ?? d.is_current ?? false,
  };
}

function isToday(dateStr) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

function formatTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
}
