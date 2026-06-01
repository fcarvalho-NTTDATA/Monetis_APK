import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Alert, ActivityIndicator, KeyboardAvoidingView,
  Platform, RefreshControl,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

const TYPE_COLORS = { checking: '#2563EB', savings: '#16A34A', user: '#7C3AED' };

export default function AccountsScreen() {
  const { accounts, accountHolder, createAccount, refresh, loading } = useAuth();
  const [accountName, setAccountName] = useState('');
  const [deposit, setDeposit] = useState('');
  const [creating, setCreating] = useState(false);

  const totalBalance = accounts.reduce((s, a) => s + (a.amount || 0), 0);

  const handleCreate = async () => {
    if (!accountName.trim()) { Alert.alert('Error', 'Please enter an account name.'); return; }
    if (accountName.trim().length > 25) { Alert.alert('Error', 'Name must be less than 25 characters.'); return; }
    const dep = parseFloat(deposit);
    if (!dep || dep < 10) { Alert.alert('Error', 'Minimum deposit is €10.'); return; }
    if (dep % 10 !== 0) { Alert.alert('Error', 'Initial deposit must be a multiple of 10.'); return; }
    if (accounts.length >= 6) { Alert.alert('Error', 'Maximum number of accounts reached (6).'); return; }

    setCreating(true);
    try {
      await createAccount(accountName.trim(), dep);
      setAccountName('');
      setDeposit('');
      Alert.alert('Success', 'Account created successfully!');
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />}
      >
        {/* ── Balance banner ── */}
        <View style={styles.balanceBanner}>
          <Text style={styles.balanceLabel}>Total Balance EUR</Text>
          <Text style={styles.balanceAmount}>€ {totalBalance.toFixed(2)}</Text>
          <Text style={styles.balanceSub}>{accounts.length} account{accounts.length !== 1 ? 's' : ''}</Text>
        </View>

        {/* ── Account list ── */}
        {accounts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Accounts</Text>
            {accounts.map(acc => (
              <View key={acc.id} style={styles.accCard}>
                <View style={styles.accHeader}>
                  <View style={[styles.accIconBox, { backgroundColor: (TYPE_COLORS[acc.type] || COLORS.primary) + '20' }]}>
                    <Text style={styles.accIcon}>
                      {acc.type === 'checking' ? '💳' : acc.type === 'savings' ? '🐷' : '🏦'}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.accName}>{acc.name}</Text>
                    <Text style={styles.accType}>{acc.type}</Text>
                  </View>
                  <View style={[styles.accBalanceBadge, { backgroundColor: (TYPE_COLORS[acc.type] || COLORS.primary) + '15' }]}>
                    <Text style={[styles.accBalance, { color: TYPE_COLORS[acc.type] || COLORS.primary }]}>
                      €{acc.amount?.toFixed(2)}
                    </Text>
                  </View>
                </View>
                <View style={styles.ibanRow}>
                  <Text style={styles.ibanLabel}>IBAN</Text>
                  <Text style={styles.ibanValue} numberOfLines={1}>{acc.iban}</Text>
                </View>
                <View style={styles.ibanRow}>
                  <Text style={styles.ibanLabel}>Holder</Text>
                  <Text style={styles.ibanValue}>{accountHolder}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ── Create account form ── */}
        {accounts.length < 6 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>New Account</Text>
            <View style={styles.formCard}>
              <Text style={styles.label}>Account Holder</Text>
              <TextInput style={[styles.input, styles.inputDisabled]} value={accountHolder} editable={false} />

              <Text style={styles.label}>Account Name</Text>
              <TextInput
                style={styles.input}
                value={accountName}
                onChangeText={setAccountName}
                placeholder="e.g. Savings, Vacation..."
                placeholderTextColor={COLORS.textMuted}
                maxLength={25}
              />

              <Text style={styles.label}>Initial Deposit (€)</Text>
              <View style={styles.amountRow}>
                <Text style={styles.currency}>€</Text>
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  value={deposit}
                  onChangeText={setDeposit}
                  placeholder="10, 20, 50, 100..."
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="number-pad"
                />
              </View>
              <Text style={styles.hint}>
                Initial deposit must be a multiple of 10. Minimum deposit is €10.{'\n'}
                Funds are debited from your Checking account.
              </Text>

              <TouchableOpacity style={styles.btn} onPress={handleCreate} disabled={creating}>
                {creating ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Create account</Text>}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: 40 },
  balanceBanner: { backgroundColor: COLORS.primary, padding: 24, alignItems: 'center' },
  balanceLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 14, marginBottom: 4 },
  balanceAmount: { color: '#fff', fontSize: 36, fontWeight: '900' },
  balanceSub: { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 4 },
  section: { padding: 16 },
  sectionTitle: {
    fontSize: 18, fontWeight: '800', color: COLORS.text,
    marginBottom: 12, borderLeftWidth: 3, borderLeftColor: COLORS.primary, paddingLeft: 10,
  },
  accCard: {
    backgroundColor: COLORS.white, borderRadius: 14, padding: 16,
    marginBottom: 12, borderWidth: 1, borderColor: COLORS.border,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  accHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  accIconBox: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  accIcon: { fontSize: 22 },
  accName: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  accType: { fontSize: 12, color: COLORS.textMuted, textTransform: 'capitalize', marginTop: 2 },
  accBalanceBadge: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  accBalance: { fontSize: 16, fontWeight: '800' },
  ibanRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 6, borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  ibanLabel: { fontSize: 13, color: COLORS.textMuted, fontWeight: '500' },
  ibanValue: { fontSize: 13, color: COLORS.text, fontWeight: '600', maxWidth: '70%', textAlign: 'right' },
  formCard: {
    backgroundColor: COLORS.white, borderRadius: 14, padding: 20,
    borderWidth: 1, borderColor: COLORS.border,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
  },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: COLORS.inputBg, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: COLORS.text, marginBottom: 2,
  },
  inputDisabled: { color: COLORS.textSecondary, backgroundColor: COLORS.background },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  currency: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  hint: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, marginBottom: 4, lineHeight: 17 },
  btn: { backgroundColor: COLORS.primary, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 18 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
