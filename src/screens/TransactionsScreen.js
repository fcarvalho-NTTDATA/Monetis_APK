import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

export default function TransactionsScreen() {
  const { transactions } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = transactions.filter(tx => {
    const matchSearch = !search || (tx.description || tx.entity || '').toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || tx.type === filter;
    return matchSearch && matchFilter;
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transactions</Text>
        <TextInput
          style={styles.search}
          value={search}
          onChangeText={setSearch}
          placeholder="Search transactions..."
          placeholderTextColor={COLORS.textMuted}
        />
        <View style={styles.filterRow}>
          {['all', 'transfer', 'payment'].map(f => (
            <TouchableOpacity key={f} style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
              onPress={() => setFilter(f)}>
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>Nothing to display at the moment.</Text>
          <Text style={styles.emptyText}>We'll track all your transactions here.</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item: tx }) => <TxCard tx={tx} />}
        />
      )}
    </View>
  );
}

function TxCard({ tx }) {
  const isOut = tx.direction === 'out' || tx.type === 'payment';
  const typeLabel = tx.type === 'payment' ? '💳 Payment' : '💸 Transfer';
  return (
    <View style={styles.card}>
      <View style={[styles.iconBadge, isOut ? styles.iconOut : styles.iconIn]}>
        <Text style={styles.iconText}>{tx.type === 'payment' ? '💳' : isOut ? '↑' : '↓'}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.txDesc}>{tx.description || tx.entity || 'Transaction'}</Text>
        <Text style={styles.txMeta}>
          {typeLabel}
          {tx.category ? ` · ${tx.category}` : ''}
          {' · '}{new Date(tx.date).toLocaleDateString('pt-PT')}
        </Text>
        {tx.reference && <Text style={styles.txRef}>Ref: {tx.reference}</Text>}
      </View>
      <Text style={[styles.txAmount, isOut ? styles.txOut : styles.txIn]}>
        {isOut ? '-' : '+'}€{parseFloat(tx.amount).toFixed(2)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.white, padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 10 },
  search: {
    backgroundColor: COLORS.inputBg, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 14, color: COLORS.text, marginBottom: 10,
  },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterBtn: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border,
  },
  filterBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  filterTextActive: { color: '#fff', fontWeight: '700' },
  list: { padding: 16, gap: 10 },
  card: {
    backgroundColor: COLORS.white, borderRadius: 12, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1, borderColor: COLORS.border,
    shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1,
  },
  iconBadge: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  iconOut: { backgroundColor: COLORS.errorBg },
  iconIn: { backgroundColor: COLORS.successBg },
  iconText: { fontSize: 18 },
  txDesc: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  txMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  txRef: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  txAmount: { fontSize: 15, fontWeight: '800' },
  txOut: { color: COLORS.error },
  txIn: { color: COLORS.success },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, textAlign: 'center', marginBottom: 6 },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
});
