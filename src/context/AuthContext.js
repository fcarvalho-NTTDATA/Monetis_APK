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

    // Merge with locally-stored balances (API doesn't return balance field)
    const storedBalances = await AsyncStorage.getItem(`balances_${user.email}`);
    const balanceMap = storedBalances ? JSON.parse(storedBalances) : {};
    const merged = mapped.map(acc => ({
      ...acc,
      balance: balanceMap[acc.iban] ?? acc.balance,
    }));

    setAccounts(merged);
    return merged;
  };

  // ── Persist balance locally after create/transfer ─────────────────────────
  const saveBalances = async (accs) => {
    const map = {};
    accs.forEach(a => { map[a.iban] = a.balance; });
    await AsyncStorage.setItem(`balances_${user.email}`, JSON.stringify(map));
  };

  // ── Create account ─────────────────────────────────────────────────────────
  const createAccount = async (accountData) => {
    setLoading(true);
    try {
      // 1. Top up the checking account first (server requires checking balance
      //    before creating sub-accounts from it)
      await apiAddMoney(
        user.email,
        user.password,
        parseFloat(accountData.initialDeposit),
      );

      // 2. Create the account — server moves funds from checking
      await apiCreateAccount(
        user.email,
        user.password,
        accountData.accountName,
        parseFloat(accountData.initialDeposit),
      );

      // 3. Refresh account list from server
      const updated = await refreshAccounts();

      // 4. Find the newly created account (matched by name) and store its balance
      const newAcc = updated?.find(a => a.accountName === accountData.accountName);
      if (newAcc) {
        const storedBalances = await AsyncStorage.getItem(`balances_${user.email}`);
        const balanceMap = storedBalances ? JSON.parse(storedBalances) : {};
        balanceMap[newAcc.iban] = parseFloat(accountData.initialDeposit);
        await AsyncStorage.setItem(`balances_${user.email}`, JSON.stringify(balanceMap));
        // Re-apply merged balances
        return refreshAccounts();
      }
      return updated;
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
 * Normalise any shape the getIbanByEmail endpoint might return into a flat
 * array of { id, accountName, iban, balance, accountHolder, createdAt }.
 *
 * Known Prisma model fields for MONETIS:
 *   userAccount: { id, user_id, type, iban, amount, name, created_at }
 */
function normaliseIbanResponse(data) {
  if (!data) return [];

  // ── unwrap common envelope keys ──────────────────────────────────────────
  const candidates = [
    data.mappedAccounts,                          // ← actual MONETIS key
    data.accounts, data.ibans, data.data, data.userAccounts,
    data.result, data.results, data.body,
  ];
  for (const c of candidates) {
    if (Array.isArray(c) && c.length > 0) return normaliseIbanResponse(c);
  }

  // ── top-level array ───────────────────────────────────────────────────────
  if (Array.isArray(data)) {
    return data
      .filter(item => item && typeof item === 'object')
      .map((item, i) => ({
        id:            String(item.id   || item._id   || item.iban || i),
        accountName:   item.name        || item.accountName  || item.type || `Account ${i + 1}`,
        type:          item.type        || 'user',
        iban:          item.iban        || item.IBAN         || '',
        // API doesn't return balance — use locally tracked value if available
        balance:       parseFloat(item.amount ?? item.balance ?? item.value ?? 0),
        accountHolder: item.accountHolder || item.owner || '',
        createdAt:     item.created_at  || item.createdAt   || new Date().toISOString(),
      }));
  }

  // ── single account object ─────────────────────────────────────────────────
  if (data.iban || data.IBAN || data.amount !== undefined) {
    return [{
      id:            String(data.id || data._id || 0),
      accountName:   data.name || data.accountName || data.type || 'Account',
      iban:          data.iban || data.IBAN || '',
      balance:       parseFloat(data.amount ?? data.balance ?? 0),
      accountHolder: data.accountHolder || data.owner || '',
      createdAt:     data.created_at || data.createdAt || new Date().toISOString(),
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
