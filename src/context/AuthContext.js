import React, { createContext, useState, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  apiLogin,
  apiRegister,
  apiCreateAccount,
  apiGetIbans,
  apiCreateTransaction,
  apiAddMoney,
  apiDeleteAccount,
} from '../api/monetisApi';

const AuthContext = createContext(null);

// Local credential cache key
const CRED_KEY = 'monetis_credentials';

export function AuthProvider({ children }) {
  const [user, setUser]             = useState(null);
  const [accounts, setAccounts]     = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading]       = useState(false);

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    setLoading(true);
    try {
      // Step 1: try a credentialed write operation to verify the user truly
      // exists on the server. getIbanByEmail returns 200 for unknown users
      // so we use addMoney(0) as a lightweight auth probe.
      try {
        await apiAddMoney(email, password, '0');
      } catch (probeErr) {
        // addMoney with 0 may return 400 for "invalid amount" — that's fine,
        // it means the credentials were accepted. Re-throw only auth errors.
        const msg = probeErr.message || '';
        if (/401|403|unauthori|forbidden|invalid.*user|user.*not.*found|incorrect/i.test(msg)) {
          throw new Error('Invalid email or password.');
        }
        // Any other error (400 bad amount, etc.) means auth passed — continue.
      }

      // Step 2: fetch accounts
      const ibanData = await apiGetIbans(email, password);

      const loggedUser = { email, password, name: email.split('@')[0], surname: '' };
      setUser(loggedUser);
      await AsyncStorage.setItem(CRED_KEY, JSON.stringify({ email, password }));

      const mappedAccounts = normaliseIbanResponse(ibanData);
      setAccounts(mappedAccounts);

      const storedTx = await AsyncStorage.getItem(`transactions_${email}`);
      setTransactions(storedTx ? JSON.parse(storedTx) : []);

      return loggedUser;
    } finally {
      setLoading(false);
    }
  };

  // ── Register ───────────────────────────────────────────────────────────────
  const register = async (data) => {
    setLoading(true);
    try {
      await apiRegister(data);
      // Auto-login after registration
      return login(data.email, data.password);
    } finally {
      setLoading(false);
    }
  };

  // ── Logout ─────────────────────────────────────────────────────────────────
  const logout = async () => {
    await AsyncStorage.removeItem(CRED_KEY);
    setUser(null);
    setAccounts([]);
    setTransactions([]);
  };

  // ── Refresh accounts from API ──────────────────────────────────────────────
  const refreshAccounts = async () => {
    if (!user) return;
    const ibanData = await apiGetIbans(user.email, user.password);
    const mapped = normaliseIbanResponse(ibanData);
    setAccounts(mapped);
    return mapped;
  };

  // ── Create account ─────────────────────────────────────────────────────────
  const createAccount = async (accountData) => {
    setLoading(true);
    try {
      await apiCreateAccount(
        user.email,
        user.password,
        accountData.accountName,
        accountData.initialDeposit,
      );
      return refreshAccounts();
    } finally {
      setLoading(false);
    }
  };

  // ── Add money ──────────────────────────────────────────────────────────────
  const addMoney = async (amount) => {
    setLoading(true);
    try {
      await apiAddMoney(user.email, user.password, amount);
      return refreshAccounts();
    } finally {
      setLoading(false);
    }
  };

  // ── Transfer / Payment ─────────────────────────────────────────────────────
  const addTransaction = async (tx) => {
    setLoading(true);
    try {
      // Send to API
      const txPayload = buildApiTransaction(tx);
      await apiCreateTransaction(user.email, user.password, [txPayload]);

      // Also persist locally (API has no GET history endpoint)
      const newTx = { ...tx, id: Date.now().toString(), date: new Date().toISOString() };
      const updated = [newTx, ...transactions];
      setTransactions(updated);
      await AsyncStorage.setItem(`transactions_${user.email}`, JSON.stringify(updated));

      // Refresh account balances
      await refreshAccounts();
    } finally {
      setLoading(false);
    }
  };

  // ── Delete account ─────────────────────────────────────────────────────────
  const deleteAccount = async () => {
    setLoading(true);
    try {
      await apiDeleteAccount(user.email, user.password);
      await AsyncStorage.removeItem(CRED_KEY);
      await AsyncStorage.removeItem(`transactions_${user.email}`);
      setUser(null);
      setAccounts([]);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      user, accounts, transactions, loading,
      login, register, logout,
      createAccount, addMoney, addTransaction,
      refreshAccounts, deleteAccount,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * The getIbanByEmail endpoint can return several shapes depending on the
 * server version. This normalises all of them into our account array format.
 */
function normaliseIbanResponse(data) {
  if (!data) return [];

  // Already an array of account objects
  if (Array.isArray(data)) {
    return data.map((item, i) => ({
      id: item.id || item._id || String(i),
      accountName: item.name || item.accountName || `Account ${i + 1}`,
      iban: item.iban || item.IBAN || '',
      balance: parseFloat(item.balance ?? item.amount ?? 0),
      accountHolder: item.accountHolder || '',
      createdAt: item.createdAt || new Date().toISOString(),
    }));
  }

  // Object with an "accounts" or "ibans" array
  const arr = data.accounts || data.ibans || data.data || [];
  if (Array.isArray(arr)) return normaliseIbanResponse(arr);

  // Single account object
  if (data.iban || data.IBAN) {
    return [{
      id: data.id || data._id || '0',
      accountName: data.name || data.accountName || 'Account',
      iban: data.iban || data.IBAN,
      balance: parseFloat(data.balance ?? data.amount ?? 0),
      accountHolder: data.accountHolder || '',
      createdAt: data.createdAt || new Date().toISOString(),
    }];
  }

  return [];
}

function buildApiTransaction(tx) {
  if (tx.type === 'payment') {
    return {
      description: `Payment to ${tx.entity} (ref: ${tx.reference})`,
      type: 'expense',
      amount: parseFloat(tx.amount),
    };
  }
  return {
    description: tx.description || `Transfer to ${tx.toIban}`,
    type: 'expense',
    amount: parseFloat(tx.amount),
  };
}
