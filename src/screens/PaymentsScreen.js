import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

const STEPS = ['Details', 'Confirmation', 'Success'];
const CATEGORIES = ['Utilities', 'Rent', 'Insurance', 'Subscriptions', 'Healthcare', 'Education', 'Other'];

export default function PaymentsScreen() {
  const { accounts, addTransaction } = useAuth();
  const [step, setStep] = useState(0);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [entity, setEntity] = useState('');
  const [reference, setReference] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [loading, setLoading] = useState(false);
  const [showCat, setShowCat] = useState(false);

  const handleNext = () => {
    if (!entity.trim()) { Alert.alert('Error', 'Please enter the entity.'); return; }
    if (!reference.trim()) { Alert.alert('Error', 'Please enter the reference.'); return; }
    if (!category) { Alert.alert('Error', 'Please select a category.'); return; }
    if (!amount || parseFloat(amount) <= 0) { Alert.alert('Error', 'Please enter a valid amount.'); return; }
    if (!accountId) { Alert.alert('Error', 'Please select an account.'); return; }
    const acc = accounts.find(a => a.id === accountId);
    if (acc && acc.balance < parseFloat(amount)) {
      Alert.alert('Insufficient funds', 'Your account balance is too low.'); return;
    }
    setStep(1);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await addTransaction({
        type: 'payment',
        accountId,
        entity,
        reference,
        category,
        amount,
        date,
        direction: 'out',
        description: `Payment to ${entity}`,
      });
      setStep(2);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(0); setEntity(''); setReference(''); setCategory(''); setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
  };

  const srcAccount = accounts.find(a => a.id === accountId);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <StepIndicator step={step} steps={STEPS} />

        {step === 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Fill in payment details</Text>

            {accounts.length === 0 && (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>⚠️ You need at least one account to make payments.</Text>
              </View>
            )}

            <Text style={styles.label}>From account</Text>
            {accounts.map(acc => (
              <TouchableOpacity key={acc.id}
                style={[styles.accOption, accountId === acc.id && styles.accOptionActive]}
                onPress={() => setAccountId(acc.id)}>
                <View style={[styles.radio, accountId === acc.id && styles.radioActive]} />
                <View>
                  <Text style={styles.accName}>{acc.accountName}</Text>
                  <Text style={styles.accIban}>{acc.iban} • €{parseFloat(acc.balance).toFixed(2)}</Text>
                </View>
              </TouchableOpacity>
            ))}

            <Text style={styles.label}>Transaction date</Text>
            <TextInput style={styles.input} value={date} onChangeText={setDate}
              placeholder="YYYY-MM-DD" placeholderTextColor={COLORS.textMuted} />

            <Text style={styles.label}>Entity</Text>
            <TextInput style={styles.input} value={entity} onChangeText={setEntity}
              placeholder="e.g. EDP, NOS, PT" placeholderTextColor={COLORS.textMuted} />

            <Text style={styles.label}>Reference</Text>
            <TextInput style={styles.input} value={reference} onChangeText={setReference}
              placeholder="Enter reference number" placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad" />

            <Text style={styles.label}>Category</Text>
            <TouchableOpacity style={styles.select} onPress={() => setShowCat(!showCat)}>
              <Text style={[styles.selectText, !category && { color: COLORS.textMuted }]}>
                {category || 'Select category'}
              </Text>
              <Text style={styles.arrow}>{showCat ? '▲' : '▼'}</Text>
            </TouchableOpacity>
            {showCat && (
              <View style={styles.dropdown}>
                {CATEGORIES.map(c => (
                  <TouchableOpacity key={c} style={styles.dropItem}
                    onPress={() => { setCategory(c); setShowCat(false); }}>
                    <Text style={[styles.dropText, category === c && styles.dropActive]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={styles.label}>Amount (€)</Text>
            <View style={styles.amountRow}>
              <Text style={styles.currency}>€</Text>
              <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]}
                value={amount} onChangeText={setAmount}
                placeholder="0.00" placeholderTextColor={COLORS.textMuted}
                keyboardType="decimal-pad" />
            </View>

            <TouchableOpacity style={styles.btn} onPress={handleNext} disabled={accounts.length === 0}>
              <Text style={styles.btnText}>Next →</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 1 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Confirm payment</Text>
            <ConfirmRow label="Account" value={srcAccount?.accountName || '—'} />
            <ConfirmRow label="Entity" value={entity} />
            <ConfirmRow label="Reference" value={reference} />
            <ConfirmRow label="Category" value={category} />
            <ConfirmRow label="Date" value={date} />
            <ConfirmRow label="Amount" value={`€ ${parseFloat(amount).toFixed(2)}`} highlight />
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.btnOutline} onPress={() => setStep(0)}>
                <Text style={styles.btnOutlineText}>← Back</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, { flex: 1 }]} onPress={handleConfirm} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Confirm</Text>}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={[styles.card, styles.successCard]}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.successTitle}>Payment Successful!</Text>
            <Text style={styles.successDesc}>€{parseFloat(amount).toFixed(2)} paid to {entity}.</Text>
            <TouchableOpacity style={styles.btn} onPress={reset}>
              <Text style={styles.btnText}>New Payment</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function StepIndicator({ step, steps }) {
  return (
    <View style={styles.stepRow}>
      {steps.map((s, i) => (
        <React.Fragment key={s}>
          <View style={styles.stepItem}>
            <View style={[styles.stepCircle, i <= step && styles.stepCircleActive]}>
              <Text style={[styles.stepNum, i <= step && styles.stepNumActive]}>{i + 1}</Text>
            </View>
            <Text style={[styles.stepLabel, i === step && styles.stepLabelActive]}>{s}</Text>
          </View>
          {i < steps.length - 1 && <View style={[styles.stepLine, i < step && styles.stepLineActive]} />}
        </React.Fragment>
      ))}
    </View>
  );
}

function ConfirmRow({ label, value, highlight }) {
  return (
    <View style={styles.confirmRow}>
      <Text style={styles.confirmLabel}>{label}</Text>
      <Text style={[styles.confirmValue, highlight && styles.confirmHighlight]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 32 },
  stepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, marginBottom: 8 },
  stepItem: { alignItems: 'center', gap: 4 },
  stepCircle: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center',
  },
  stepCircleActive: { backgroundColor: COLORS.primary },
  stepNum: { color: COLORS.textMuted, fontSize: 14, fontWeight: '700' },
  stepNumActive: { color: '#fff' },
  stepLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '500' },
  stepLabelActive: { color: COLORS.primary, fontWeight: '700' },
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.border, marginBottom: 14 },
  stepLineActive: { backgroundColor: COLORS.primary },
  card: {
    backgroundColor: COLORS.white, borderRadius: 16, padding: 20,
    borderWidth: 1, borderColor: COLORS.border,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 16 },
  warningBox: { backgroundColor: '#FFFBEB', borderRadius: 8, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#FDE68A' },
  warningText: { color: '#92400E', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6, marginTop: 14 },
  input: {
    backgroundColor: COLORS.inputBg, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: COLORS.text, marginBottom: 2,
  },
  accOption: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: 10, borderWidth: 1,
    borderColor: COLORS.border, marginBottom: 8, backgroundColor: COLORS.inputBg,
  },
  accOptionActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  accName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  accIban: { fontSize: 12, color: COLORS.textMuted, marginTop: 1 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: COLORS.border },
  radioActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  select: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.inputBg, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, marginTop: 2,
  },
  selectText: { fontSize: 15, color: COLORS.text },
  arrow: { color: COLORS.textMuted, fontSize: 12 },
  dropdown: {
    backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: 10, marginTop: 2, overflow: 'hidden',
  },
  dropItem: { paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  dropText: { fontSize: 15, color: COLORS.text },
  dropActive: { color: COLORS.primary, fontWeight: '700' },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  currency: { fontSize: 20, color: COLORS.text, fontWeight: '700' },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: 10,
    paddingVertical: 14, alignItems: 'center', marginTop: 20,
  },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
  btnOutline: {
    borderWidth: 2, borderColor: COLORS.primary, borderRadius: 10,
    paddingVertical: 13, paddingHorizontal: 16, alignItems: 'center',
  },
  btnOutlineText: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  confirmRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  confirmLabel: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  confirmValue: { fontSize: 14, color: COLORS.text, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
  confirmHighlight: { color: COLORS.primary, fontSize: 18, fontWeight: '800' },
  successCard: { alignItems: 'center', paddingVertical: 40 },
  successIcon: { fontSize: 64, marginBottom: 16 },
  successTitle: { fontSize: 24, fontWeight: '900', color: COLORS.success, marginBottom: 8 },
  successDesc: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 24 },
});
