import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  apiLogin, apiRegister,
  apiGetUserData, apiGetUserProfile, apiGetTransactions,
  apiCreateAccount, apiEditAccount,
  apiTransfer, apiTopup, apiWithdraw, apiPayment,
  apiUpdateSettings, apiUpdatePassword, apiDeleteAccount,
} from '../api/monetisApi';

const AuthContext = createContext(null);
const SESSION_KEY = 'monetis_session'; // stores { token, userName, email }

export function AuthProvider({ children }) {
  const [token, setToken]               = useState(null);
  const [user, setUser]                 = useState(null);   // profile fields
  const [accounts, setAccounts]         = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [accountHolder, setAccountHolder] = useState('');
  const [loading, setLoading]           = useState(false);

  // ── Restore session on app start ─────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem(SESSION_KEY);
      if (stored) {
        const session = JSON.parse(stored);
        setToken(session.token);
        setUser({ email: session.email, name: session.userName });
        setAccountHolder(session.userName);
        // Refresh data in background
        _loadData(session.token).catch(() => {});
      }
    })();
  }, []);

  // ── Internal data loader ─────────────────────────────────────────────────
  async function _loadData(jwt) {
    const data = await apiGetUserData(jwt);
    setAccounts(data.accounts || []);
    setTransactions(data.history || []);
    setAccountHolder(data.accountHolder || '');
    return data;
  }

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    setLoading(true);
    try {
      const { token: jwt, userName } = await apiLogin(email, password);

      setToken(jwt);
      setUser({ email, name: userName });
      setAccountHolder(userName);
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ token: jwt, email, userName }));

      await _loadData(jwt);
    } finally {
      setLoading(false);
    }
  };

  // ── Register ──────────────────────────────────────────────────────────────
  const register = async (data) => {
    setLoading(true);
    try {
      await apiRegister(data);
      await login(data.email, data.password);
    } finally {
      setLoading(false);
    }
  };

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    setToken(null);
    setUser(null);
    setAccounts([]);
    setTransactions([]);
    setAccountHolder('');
  };

  // ── Refresh ───────────────────────────────────────────────────────────────
  const refresh = async () => {
    if (!token) return;
    setLoading(true);
    try {
      await _loadData(token);
    } finally {
      setLoading(false);
    }
  };

  // ── Account operations ────────────────────────────────────────────────────
  const createAccount = async (name, amount) => {
    setLoading(true);
    try {
      await apiCreateAccount(token, name, amount);
      await _loadData(token);
    } finally {
      setLoading(false);
    }
  };

  const editAccount = async (accountId, newName) => {
    setLoading(true);
    try {
      await apiEditAccount(token, accountId, newName);
      await _loadData(token);
    } finally {
      setLoading(false);
    }
  };

  // ── Transfer / Topup / Withdraw ───────────────────────────────────────────
  const transfer = async (accountId, iban, amount) => {
    setLoading(true);
    try {
      await apiTransfer(token, accountId, iban, amount);
      await _loadData(token);
    } finally {
      setLoading(false);
    }
  };

  const topup = async (destAccountId, amount, sourceAccountId) => {
    setLoading(true);
    try {
      await apiTopup(token, destAccountId, amount, sourceAccountId);
      await _loadData(token);
    } finally {
      setLoading(false);
    }
  };

  const withdraw = async (accountId, amount) => {
    setLoading(true);
    try {
      await apiWithdraw(token, accountId, amount);
      await _loadData(token);
    } finally {
      setLoading(false);
    }
  };

  // ── Payment ───────────────────────────────────────────────────────────────
  const payment = async (accountId, details) => {
    setLoading(true);
    try {
      await apiPayment(token, accountId, details);
      await _loadData(token);
    } finally {
      setLoading(false);
    }
  };

  // ── Settings ──────────────────────────────────────────────────────────────
  const updateSettings = async (fields) => {
    setLoading(true);
    try {
      await apiUpdateSettings(token, fields);
      // Refresh profile
      const profile = await apiGetUserProfile(token);
      if (profile?.user) {
        const u = profile.user;
        setUser({ ...u, name: `${u.name} ${u.surname}` });
        const newSession = JSON.parse(await AsyncStorage.getItem(SESSION_KEY) || '{}');
        newSession.email = u.email;
        await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
      }
    } finally {
      setLoading(false);
    }
  };

  const updatePassword = async (oldPassword, newPassword, confirmNewPassword) => {
    setLoading(true);
    try {
      await apiUpdatePassword(token, oldPassword, newPassword, confirmNewPassword);
    } finally {
      setLoading(false);
    }
  };

  const deleteAccount = async () => {
    setLoading(true);
    try {
      await apiDeleteAccount(token);
      await AsyncStorage.removeItem(SESSION_KEY);
      setToken(null);
      setUser(null);
      setAccounts([]);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      token, user, accounts, transactions, accountHolder, loading,
      login, register, logout, refresh,
      createAccount, editAccount,
      transfer, topup, withdraw, payment,
      updateSettings, updatePassword, deleteAccount,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
