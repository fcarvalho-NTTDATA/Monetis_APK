import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

// { code: ISO-2, label: display name } — codes must match server ibanCodes keys
const COUNTRIES = [
  { code: 'PT', label: 'Portugal' },
  { code: 'ES', label: 'Spain' },
  { code: 'FR', label: 'France' },
  { code: 'DE', label: 'Germany' },
  { code: 'IT', label: 'Italy' },
  { code: 'GB', label: 'United Kingdom' },
  { code: 'NL', label: 'Netherlands' },
  { code: 'BE', label: 'Belgium' },
  { code: 'AT', label: 'Austria' },
  { code: 'CH', label: 'Switzerland' },
  { code: 'SE', label: 'Sweden' },
  { code: 'NO', label: 'Norway' },
  { code: 'DK', label: 'Denmark' },
  { code: 'FI', label: 'Finland' },
  { code: 'PL', label: 'Poland' },
  { code: 'CZ', label: 'Czech Republic' },
  { code: 'RO', label: 'Romania' },
  { code: 'HU', label: 'Hungary' },
  { code: 'GR', label: 'Greece' },
  { code: 'BR', label: 'Brazil' },
  { code: 'LU', label: 'Luxembourg' },
  { code: 'IE', label: 'Ireland' },
];

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '', surname: '', email: '', phone: '',
    street: '', postal: '', city: '', country: 'PT',
    password: '', confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showCountry, setShowCountry] = useState(false);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    if (!form.name || !form.surname || !form.email || !form.phone) return 'Please fill in personal details.';
    if (!form.street || !form.postal || !form.city) return 'Please fill in address details.';
    if (!form.password || !form.confirmPassword) return 'Please fill in password fields.';
    if (form.password.length < 8) return 'Password must be at least 8 characters.';
    if (!/[a-zA-Z]/.test(form.password)) return 'Password must contain a letter.';
    if (!/[0-9]/.test(form.password)) return 'Password must contain a number.';
    if (!/[@$!%*?&+=#^()\-]/.test(form.password)) return 'Password must contain a special character.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    if (!agreed) return 'Please accept the Terms of Service.';
    return null;
  };

  const handleRegister = async () => {
    const err = validate();
    if (err) { Alert.alert('Validation Error', err); return; }
    setLoading(true);
    try {
      await register({ ...form, email: form.email.trim().toLowerCase() });
      navigation.replace('Main');
    } catch (e) {
      Alert.alert('Registration failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, field, ...props }) => (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={form[field]}
        onChangeText={v => update(field, v)}
        placeholderTextColor={COLORS.textMuted}
        {...props}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => navigation.navigate('Home')} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.logo}>MONETIS</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Create your account</Text>
          <Text style={styles.cardSub}>Join MONETIS — it's free</Text>

          <SectionHeader title="User Information" />
          <Field label="Name" field="name" placeholder="First name" />
          <Field label="Surname" field="surname" placeholder="Last name" />
          <Field label="Email address" field="email" placeholder="your@email.com" keyboardType="email-address" autoCapitalize="none" />
          <Field label="Phone number" field="phone" placeholder="+351 999 999 999" keyboardType="phone-pad" />

          <SectionHeader title="Address Information" />
          <Field label="Street address" field="street" placeholder="Rua Exemplo, 123" />
          <Field label="Postal code" field="postal" placeholder="1000-001" />
          <Field label="City" field="city" placeholder="Lisbon" />

          <Text style={styles.label}>Country</Text>
          <TouchableOpacity style={styles.select} onPress={() => setShowCountry(!showCountry)}>
            <Text style={styles.selectText}>
              {COUNTRIES.find(c => c.code === form.country)?.label || form.country}
            </Text>
            <Text style={styles.selectArrow}>{showCountry ? '▲' : '▼'}</Text>
          </TouchableOpacity>
          {showCountry && (
            <View style={styles.dropdown}>
              {COUNTRIES.map(c => (
                <TouchableOpacity key={c.code} style={styles.dropItem}
                  onPress={() => { update('country', c.code); setShowCountry(false); }}>
                  <Text style={[styles.dropText, form.country === c.code && styles.dropTextActive]}>
                    {c.label} ({c.code})
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <SectionHeader title="Security Information" />
          <Text style={styles.label}>Password</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
              value={form.password}
              onChangeText={v => update('password', v)}
              placeholder="Create password"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry={!showPass}
            />
            <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
              <Text>{showPass ? '🙈' : '👁'}</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.hint}>8+ characters with a letter, number, and one special character: @$!%*?&+=#^()-</Text>

          <Text style={styles.label}>Confirm password</Text>
          <TextInput
            style={styles.input}
            value={form.confirmPassword}
            onChangeText={v => update('confirmPassword', v)}
            placeholder="Repeat password"
            placeholderTextColor={COLORS.textMuted}
            secureTextEntry={!showPass}
          />

          <TouchableOpacity style={styles.checkRow} onPress={() => setAgreed(!agreed)}>
            <View style={[styles.checkbox, agreed && styles.checkboxActive]}>
              {agreed && <Text style={styles.checkMark}>✓</Text>}
            </View>
            <Text style={styles.checkText}>I agree to the <Text style={styles.link}>Terms of Service</Text></Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Sign up</Text>}
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Sign in!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SectionHeader({ title }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 24, paddingTop: 56, paddingBottom: 40 },
  backBtn: { marginBottom: 16 },
  backText: { color: COLORS.primary, fontSize: 15, fontWeight: '600' },
  logo: { fontSize: 28, fontWeight: '900', color: COLORS.primary, letterSpacing: 2, marginBottom: 24, textAlign: 'center' },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  cardTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  cardSub: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 20 },
  sectionHeader: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
    marginTop: 20,
    marginBottom: 12,
    paddingBottom: 6,
  },
  sectionHeaderText: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 5, marginTop: 10 },
  input: {
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 2,
  },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn: { padding: 10 },
  hint: { fontSize: 11, color: COLORS.textMuted, marginTop: 4, marginBottom: 4, lineHeight: 16 },
  select: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 2,
  },
  selectText: { fontSize: 15, color: COLORS.text },
  selectArrow: { color: COLORS.textMuted, fontSize: 12 },
  dropdown: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    marginTop: 2,
    overflow: 'hidden',
  },
  dropItem: { paddingHorizontal: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  dropText: { fontSize: 15, color: COLORS.text },
  dropTextActive: { color: COLORS.primary, fontWeight: '700' },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginTop: 18, gap: 10 },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  checkMark: { color: '#fff', fontSize: 14, fontWeight: '700' },
  checkText: { fontSize: 14, color: COLORS.textSecondary, flex: 1 },
  link: { color: COLORS.primary, fontWeight: '700' },
  btn: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 14 },
  loginText: { color: COLORS.textSecondary, fontSize: 14 },
  loginLink: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
});
