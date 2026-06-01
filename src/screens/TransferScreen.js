import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

const STEPS = ['Details', 'Confirmation', 'Success'];

export default function TransferScreen() {
  const { accounts, transfer, topup, loading } = useAuth();
  const [step, setStep] = useState(0);
  const [ownAccount, setOwnAccount] = useState(false);
  const [sourceId, setSourceId] = useState(null);
  const [targetId, setTargetId] = useState(null);
  const [iban, setIban] = useState('');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);

  const src = accounts.find(a => a.id === sourceId) || accounts[0];
  const srcId = src?.id;

  const handleNext = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { Alert.alert('Error', 'Please enter a valid amount.'); return; }
    if (!src) { Alert.alert('Error', 'Please select a source account.'); return; }
    if (src.amount < amt) { Alert.alert('Insufficient balance', `Account only has €${src.amount.toFixed(2)}.`); return; }
    if (!ownAccount && !iban.trim()) { Alert.alert('Error', 'Please enter the destination IBAN.'); return; }
    if (ownAccount && !targetId) { Alert.alert('Error', 'Please select a destination account.'); return; }
    setStep(1);
  };

  const handleConfirm = async () => {
    setBusy(true);
    try {
      const amt = parseFloat(amount);
      if (ownAccount) {
        await topup(targetId, amt, srcId);
      } else {
        await transfer(srcId, iban.replaceAll(' ', ''), amt);
      }
      setStep(2);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setStep(0); setIban(''); setAmount(''); setOwnAccount(false); setTargetId(null);
  };

  const tgt = accounts.find(a => a.id === targetId);
  const others = accounts.filter(a => a.id !== srcId);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <StepIndicator step={step} steps={STEPS} />

        {step === 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Fill in transaction details</Text>

            <Text style={styles.label}>From account</Text>
            {accounts.map(acc => (
              <TouchableOpacity key={acc.id} style={[styles.accOption, srcId === acc.id && styles.accOptionActive]}
                onPress={() => setSourceId(acc.id)}>
                <View style={[styles.radio, srcId === acc.id && styles.radioActive]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.accName}>{acc.name}</Text>
                  <Text style={styles.accMeta}>€{acc.amount?.toFixed(2)}  ·  {acc.iban?.slice(0, 12)}…</Text>
                </View>
              </TouchableOpacity>
            ))}

            <Text style={styles.label}>Destination type</Text>
            <View style={styles.radioRow}>
              <RadioBtn label="Other Account" active={!ownAccount} onPress={() => { setOwnAccount(false); setTargetId(null); }} />
              <RadioBtn label="Own Account"   active={ownAccount}  onPress={() => setOwnAccount(true)} />
            </View>

            {!ownAccount && (
              <>
                <Text style={styles.label}>IBAN</Text>
                <TextInput style={styles.input} value={iban} onChangeText={setIban}
                  placeholder="PT50000000000000000000000"
                  placeholderTextColor={COLORS.textMuted} autoCapitalize="characters" />
              </>
            )}

            {ownAccount && (
              <>
                <Text style={styles.label}>To account</Text>
                {others.length === 0
                  ? <Text style={styles.hint}>No other accounts available.</Text>
                  : others.map(acc => (
                    <TouchableOpacity key={acc.id} style={[styles.accOption, targetId === acc.id && styles.accOptionActive]}
                      onPress={() => setTargetId(acc.id)}>
                      <View style={[styles.radio, targetId === acc.id && styles.radioActive]} />
                      <Text style={styles.accName}>{acc.name}  ·  €{acc.amount?.toFixed(2)}</Text>
                    </TouchableOpacity>
                  ))
                }
              </>
            )}

            <Text style={styles.label}>Amount (€)</Text>
            <View style={styles.amountRow}>
              <Text style={styles.currency}>€</Text>
              <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]}
                value={amount} onChangeText={setAmount}
                placeholder="0.00" placeholderTextColor={COLORS.textMuted} keyboardType="decimal-pad" />
            </View>

            <TouchableOpacity style={styles.btn} onPress={handleNext}>
              <Text style={styles.btnText}>Next →</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 1 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Confirm transfer</Text>
            <ConfirmRow label="From"   value={`${src?.name}\n€${src?.amount?.toFixed(2)}`} />
            <ConfirmRow label="To"     value={ownAccount ? tgt?.name || '—' : iban} />
            <ConfirmRow label="Amount" value={`€ ${parseFloat(amount).toFixed(2)}`} highlight />
            <ConfirmRow label="Balance after" value={`€ ${(src?.amount - parseFloat(amount)).toFixed(2)}`} />
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.btnOutline} onPress={() => setStep(0)}>
                <Text style={styles.btnOutlineText}>← Back</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, { flex: 1 }]} onPress={handleConfirm} disabled={busy}>
                {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Confirm</Text>}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={[styles.card, styles.successCard]}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.successTitle}>Transfer Successful!</Text>
            <Text style={styles.successDesc}>€{parseFloat(amount).toFixed(2)} transferred successfully.</Text>
            <TouchableOpacity style={styles.btn} onPress={reset}>
              <Text style={styles.btnText}>New Transfer</Text>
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

function RadioBtn({ label, active, onPress }) {
  return (
    <TouchableOpacity style={styles.radioOption} onPress={onPress}>
      <View style={[styles.radio, active && styles.radioActive]} />
      <Text style={styles.radioLabel}>{label}</Text>
    </TouchableOpacity>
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
  stepCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  stepCircleActive: { backgroundColor: COLORS.primary },
  stepNum: { color: COLORS.textMuted, fontSize: 14, fontWeight: '700' },
  stepNumActive: { color: '#fff' },
  stepLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '500' },
  stepLabelActive: { color: COLORS.primary, fontWeight: '700' },
  stepLine: { flex: 1, height: 2, backgroundColor: COLORS.border, marginBottom: 14 },
  stepLineActive: { backgroundColor: COLORS.primary },
  card: { backgroundColor: COLORS.white, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: COLORS.border, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: COLORS.inputBg, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.text, marginBottom: 2 },
  accOption: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, marginBottom: 8, backgroundColor: COLORS.inputBg },
  accOptionActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  accName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  accMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: COLORS.border },
  radioActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  radioRow: { flexDirection: 'row', gap: 16 },
  radioOption: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  radioLabel: { fontSize: 14, color: COLORS.text },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  currency: { fontSize: 20, color: COLORS.text, fontWeight: '700' },
  hint: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  btn: { backgroundColor: COLORS.primary, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 20 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
  btnOutline: { borderWidth: 2, borderColor: COLORS.primary, borderRadius: 10, paddingVertical: 13, paddingHorizontal: 16, alignItems: 'center' },
  btnOutlineText: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  confirmRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  confirmLabel: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  confirmValue: { fontSize: 14, color: COLORS.text, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
  confirmHighlight: { color: COLORS.primary, fontSize: 18, fontWeight: '800' },
  successCard: { alignItems: 'center', paddingVertical: 40 },
  successIcon: { fontSize: 64, marginBottom: 16 },
  successTitle: { fontSize: 24, fontWeight: '900', color: COLORS.success, marginBottom: 8 },
  successDesc: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 24 },
});
