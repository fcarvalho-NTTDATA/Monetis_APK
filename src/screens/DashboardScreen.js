import React, { useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

export default function DashboardScreen({ navigation }) {
  const { user, accounts, transactions, accountHolder, loading, refresh } = useAuth();

  const totalBalance = useMemo(() => accounts.reduce((s, a) => s + (a.amount || 0), 0), [accounts]);

  const last10days = useMemo(() => {
    const since = new Date(); since.setDate(since.getDate() - 10);
    return transactions.filter(t => new Date(t.date || t.created_at) >= since);
  }, [transactions]);

  const expenses = last10days.filter(t => t.amount < 0 && t.type !== 'transfer between accounts');
  const income   = last10days.filter(t => t.amount > 0 && t.type !== 'transfer between accounts');
  const totalExpenses = expenses.reduce((s, t) => s + Math.abs(t.amount), 0);
  const totalIncome   = income.reduce((s, t) => s + t.amount, 0);

  const displayName = accountHolder || user?.name || '';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />}
    >
      <View style={styles.welcomeBanner}>
        <Text style={styles.welcomeText}>Welcome, {displayName} 👋</Text>
        <Text style={styles.welcomeSub}>Pull down to refresh</Text>
      </View>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Total Balance</Text>
        <Text style={styles.balanceAmount}>€ {totalBalance.toFixed(2)}</Text>
        <Text style={styles.balanceSub}>{accounts.length} account{accounts.length !== 1 ? 's' : ''}</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, styles.statExpense]}>
          <Text style={styles.statIcon}>📉</Text>
          <Text style={styles.statLabel}>Expenses (10d)</Text>
          <Text style={styles.statAmount}>€ {totalExpenses.toFixed(2)}</Text>
        </View>
        <View style={[styles.statCard, styles.statIncome]}>
          <Text style={styles.statIcon}>📈</Text>
          <Text style={styles.statLabel}>Income (10d)</Text>
          <Text style={styles.statAmount}>€ {totalIncome.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <ActionBtn icon="💸" label="Transfer"     onPress={() => navigation.navigate('Transfer')} />
          <ActionBtn icon="💳" label="Payments"     onPress={() => navigation.navigate('Payments')} />
          <ActionBtn icon="📋" label="Transactions" onPress={() => navigation.navigate('Transactions')} />
          <ActionBtn icon="🏦" label="Accounts"     onPress={() => navigation.navigate('Accounts')} />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Accounts</Text>
      {accounts.length === 0
        ? <EmptyState msg="No accounts yet. Create one in the Accounts tab!" />
        : accounts.map(acc => <AccountRow key={acc.id} acc={acc} />)
      }

      <Text style={styles.sectionTitle}>Recent Transactions</Text>
      {transactions.length === 0
        ? <EmptyState msg="Nothing to display at the moment. We'll track all your transactions here." />
        : transactions.slice(0, 7).map(tx => <TxItem key={tx.id} tx={tx} />)
      }
    </ScrollView>
  );
}

function EmptyState({ msg }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>📭</Text>
      <Text style={styles.emptyText}>{msg}</Text>
    </View>
  );
}

function AccountRow({ acc }) {
  return (
    <View style={styles.accRow}>
      <View style={[styles.accDot, { backgroundColor: TYPE_COLORS[acc.type] || COLORS.primary }]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.accName}>{acc.name}</Text>
        <Text style={styles.accIban} numberOfLines={1}>{acc.iban}</Text>
      </View>
      <Text style={styles.accBalance}>€{acc.amount?.toFixed(2)}</Text>
    </View>
  );
}

function TxItem({ tx }) {
  const isOut = tx.amount < 0;
  return (
    <View style={styles.txItem}>
      <Text style={styles.txIcon}>{tx.type === 'payment' ? '💳' : isOut ? '↑' : '↓'}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.txDesc} numberOfLines={1}>{tx.category || tx.type}</Text>
        <Text style={styles.txDate}>{new Date(tx.date || tx.created_at).toLocaleDateString('pt-PT')}</Text>
      </View>
      <Text style={[styles.txAmount, isOut ? styles.txOut : styles.txIn]}>
        {isOut ? '' : '+'}€{Math.abs(tx.amount).toFixed(2)}
      </Text>
    </View>
  );
}

function ActionBtn({ icon, label, onPress }) {
  return (
    <TouchableOpacity style={styles.actionBtn} onPress={onPress}>
      <Text style={styles.actionIcon}>{icon}</Text>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const TYPE_COLORS = { checking: '#2563EB', savings: '#16A34A', user: '#7C3AED' };

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: 32 },
  welcomeBanner: { backgroundColor: COLORS.primary, padding: 20, paddingTop: 28 },
  welcomeText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  welcomeSub: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 },
  balanceCard: {
    backgroundColor: COLORS.primaryDark, margin: 16, borderRadius: 16,
    padding: 24, alignItems: 'center',
    shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 12, elevation: 6,
  },
  balanceLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 14, marginBottom: 4 },
  balanceAmount: { color: '#fff', fontSize: 38, fontWeight: '900' },
  balanceSub: { color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 4 },
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 8 },
  statCard: { flex: 1, borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1 },
  statExpense: { backgroundColor: COLORS.errorBg, borderColor: '#FECACA' },
  statIncome:  { backgroundColor: COLORS.successBg, borderColor: '#BBF7D0' },
  statIcon: { fontSize: 20, marginBottom: 4 },
  statLabel: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 2 },
  statAmount: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  sectionTitle: {
    fontSize: 17, fontWeight: '800', color: COLORS.text,
    paddingHorizontal: 16, marginTop: 20, marginBottom: 10,
    borderLeftWidth: 3, borderLeftColor: COLORS.primary, paddingLeft: 12,
  },
  quickActions: { marginBottom: 4 },
  actionsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10 },
  actionBtn: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: 12, padding: 12,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  actionIcon: { fontSize: 22, marginBottom: 4 },
  actionLabel: { fontSize: 11, color: COLORS.text, fontWeight: '600' },
  accRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    borderRadius: 12, padding: 14, marginHorizontal: 16, marginBottom: 8,
    borderWidth: 1, borderColor: COLORS.border, gap: 12,
  },
  accDot: { width: 10, height: 10, borderRadius: 5 },
  accName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  accIban: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  accBalance: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  txItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    borderRadius: 12, padding: 14, marginHorizontal: 16, marginBottom: 8,
    borderWidth: 1, borderColor: COLORS.border, gap: 10,
  },
  txIcon: { fontSize: 20, width: 32, textAlign: 'center' },
  txDesc: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  txDate: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: '700' },
  txOut: { color: COLORS.error },
  txIn:  { color: COLORS.success },
  emptyState: {
    backgroundColor: COLORS.white, borderRadius: 12, padding: 20,
    marginHorizontal: 16, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border, borderStyle: 'dashed',
  },
  emptyIcon: { fontSize: 32, marginBottom: 8 },
  emptyText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
});
