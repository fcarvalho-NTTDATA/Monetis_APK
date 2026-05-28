import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

const SEED_USER = {
  id: 'seed-admin',
  name: 'Admin',
  surname: 'User',
  email: 'admin@email.pt',
  password: 'admin',
  phone: '999 999 999',
  street: 'Rua da Administração, 1',
  postal: '1000-001',
  city: 'Lisboa',
  country: 'Portugal',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);

  // Seed default admin user on first launch
  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem('users');
      const users = stored ? JSON.parse(stored) : [];
      if (!users.find(u => u.email === SEED_USER.email)) {
        users.push(SEED_USER);
        await AsyncStorage.setItem('users', JSON.stringify(users));
      }
    })();
  }, []);

  const login = async (email, password) => {
    const stored = await AsyncStorage.getItem('users');
    const users = stored ? JSON.parse(stored) : [];
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) throw new Error('Invalid credentials');
    setUser(found);
    const storedAccounts = await AsyncStorage.getItem(`accounts_${found.email}`);
    setAccounts(storedAccounts ? JSON.parse(storedAccounts) : []);
    const storedTx = await AsyncStorage.getItem(`transactions_${found.email}`);
    setTransactions(storedTx ? JSON.parse(storedTx) : []);
    return found;
  };

  const register = async (data) => {
    const stored = await AsyncStorage.getItem('users');
    const users = stored ? JSON.parse(stored) : [];
    if (users.find(u => u.email === data.email)) throw new Error('Email already registered');
    const newUser = { ...data, id: Date.now().toString() };
    users.push(newUser);
    await AsyncStorage.setItem('users', JSON.stringify(users));
    setUser(newUser);
    setAccounts([]);
    setTransactions([]);
  };

  const logout = () => {
    setUser(null);
    setAccounts([]);
    setTransactions([]);
  };

  const createAccount = async (accountData) => {
    const newAccount = {
      id: Date.now().toString(),
      ...accountData,
      balance: parseFloat(accountData.initialDeposit),
      iban: generateIBAN(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...accounts, newAccount];
    setAccounts(updated);
    await AsyncStorage.setItem(`accounts_${user.email}`, JSON.stringify(updated));
    return newAccount;
  };

  const addTransaction = async (tx) => {
    const newTx = { ...tx, id: Date.now().toString(), date: new Date().toISOString() };
    const updated = [newTx, ...transactions];
    setTransactions(updated);
    await AsyncStorage.setItem(`transactions_${user.email}`, JSON.stringify(updated));

    const updatedAccounts = accounts.map(acc => {
      if (tx.type === 'transfer' && acc.iban === tx.fromIban) {
        return { ...acc, balance: acc.balance - parseFloat(tx.amount) };
      }
      if (tx.type === 'transfer' && acc.iban === tx.toIban) {
        return { ...acc, balance: acc.balance + parseFloat(tx.amount) };
      }
      if (tx.type === 'payment' && acc.id === tx.accountId) {
        return { ...acc, balance: acc.balance - parseFloat(tx.amount) };
      }
      return acc;
    });
    setAccounts(updatedAccounts);
    await AsyncStorage.setItem(`accounts_${user.email}`, JSON.stringify(updatedAccounts));
  };

  return (
    <AuthContext.Provider value={{ user, accounts, transactions, login, register, logout, createAccount, addTransaction }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

function generateIBAN() {
  const digits = Array.from({ length: 20 }, () => Math.floor(Math.random() * 10)).join('');
  return `PT50 ${digits.slice(0,4)} ${digits.slice(4,8)} ${digits.slice(8,12)} ${digits.slice(12,16)} ${digits.slice(16,20)}`;
}
