import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert,
  TextInput, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

export default function SettingsScreen({ navigation }) {
  const { user, accountHolder, logout, deleteAccount, updateSettings, updatePassword } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [pwMode, setPwMode] = useState(false);
  const [busy, setBusy] = useState(false);

  // Settings form
  const [form, setForm] = useState({});
  const [confirmPw, setConfirmPw] = useState('');
  // Password form
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmNewPw, setConfirmNewPw] = useState('');

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: async () => { await logout(); navigation.replace('Auth'); } },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert('Delete Account',
      'This will permanently delete your account and ALL data from the MONETIS server. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: async () => {
          try { await deleteAccount(); navigation.replace('Auth'); }
          catch (e) { Alert.alert('Error', e.message); }
        }},
      ]
    );
  };

  const handleUpdateSettings = async () => {
    if (!confirmPw) { Alert.alert('Error', 'Please enter your current password to confirm.'); return; }
    setBusy(true);
    try {
      await updateSettings({ ...form, confirmPassword: confirmPw });
      setEditMode(false); setConfirmPw('');
      Alert.alert('Success', 'Settings updated successfully!');
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setBusy(false); }
  };

  const handleUpdatePassword = async () => {
    setBusy(true);
    try {
      await updatePassword(oldPw, newPw, confirmNewPw);
      setPwMode(false); setOldPw(''); setNewPw(''); setConfirmNewPw('');
      Alert.alert('Success', 'Password updated successfully!');
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setBusy(false); }
  };

  const u = user || {};

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>

        {/* Profile card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {accountHolder?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'}
            </Text>
          </View>
          <Text style={styles.profileName}>{accountHolder}</Text>
          <Text style={styles.profileEmail}>{u.email}</Text>
        </View>

        {/* Personal info */}
        {!editMode ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Personal Information</Text>
              <TouchableOpacity onPress={() => { setForm({ name: u.name?.split(' ')[0] || '', surname: u.name?.split(' ').slice(1).join(' ') || '', email: u.email || '', phone: u.phone_number || '', street: u.street_address || '', postal: u.postal_code || '', city: u.city || '', country: u.country || '' }); setEditMode(true); }}>
                <Text style={styles.editBtn}>Edit</Text>
              </TouchableOpacity>
            </View>
            <InfoRow label="Email"   value={u.email} />
            <InfoRow label="Phone"   value={u.phone_number} />
            <InfoRow label="Street"  value={u.street_address} />
            <InfoRow label="Postal"  value={u.postal_code} />
            <InfoRow label="City"    value={u.city} />
            <InfoRow label="Country" value={u.country} />
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Edit Profile</Text>
            {[['Name','name'],['Surname','surname'],['Email','email'],['Phone','phone'],
              ['Street','street'],['Postal','postal'],['City','city'],['Country','country']
            ].map(([lbl, key]) => (
              <View key={key}>
                <Text style={styles.label}>{lbl}</Text>
                <TextInput style={styles.input} value={form[key] || ''} onChangeText={v => setForm(f => ({ ...f, [key]: v }))}
                  placeholderTextColor={COLORS.textMuted} />
              </View>
            ))}
            <Text style={styles.label}>Current Password (to confirm)</Text>
            <TextInput style={styles.input} value={confirmPw} onChangeText={setConfirmPw} secureTextEntry
              placeholder="Your current password" placeholderTextColor={COLORS.textMuted} />
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.btnOutline} onPress={() => setEditMode(false)}>
                <Text style={styles.btnOutlineText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, { flex: 1 }]} onPress={handleUpdateSettings} disabled={busy}>
                {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Save</Text>}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Change password */}
        {!pwMode ? (
          <TouchableOpacity style={styles.menuRow} onPress={() => setPwMode(true)}>
            <Text style={styles.menuIcon}>🔑</Text>
            <Text style={styles.menuLabel}>Change Password</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Change Password</Text>
            <Text style={styles.label}>Current Password</Text>
            <TextInput style={styles.input} value={oldPw} onChangeText={setOldPw} secureTextEntry
              placeholder="Current password" placeholderTextColor={COLORS.textMuted} />
            <Text style={styles.label}>New Password</Text>
            <TextInput style={styles.input} value={newPw} onChangeText={setNewPw} secureTextEntry
              placeholder="New password" placeholderTextColor={COLORS.textMuted} />
            <Text style={styles.label}>Confirm New Password</Text>
            <TextInput style={styles.input} value={confirmNewPw} onChangeText={setConfirmNewPw} secureTextEntry
              placeholder="Confirm new password" placeholderTextColor={COLORS.textMuted} />
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.btnOutline} onPress={() => setPwMode(false)}>
                <Text style={styles.btnOutlineText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, { flex: 1 }]} onPress={handleUpdatePassword} disabled={busy}>
                {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Update</Text>}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* App info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App</Text>
          <InfoRow label="Version" value="1.0.0" />
          <InfoRow label="Server"  value="monetis-delta.vercel.app" />
        </View>

        {/* Actions */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount}>
          <Text style={styles.logoutIcon}>🗑️</Text>
          <Text style={styles.deleteText}>Delete Account</Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value || '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: 40 },
  profileCard: { backgroundColor: COLORS.primary, alignItems: 'center', paddingTop: 32, paddingBottom: 28 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)' },
  avatarText: { color: '#fff', fontSize: 26, fontWeight: '800' },
  profileName: { color: '#fff', fontSize: 20, fontWeight: '800', marginBottom: 4 },
  profileEmail: { color: 'rgba(255,255,255,0.75)', fontSize: 14 },
  section: { margin: 16, backgroundColor: COLORS.white, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  editBtn: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderTopWidth: 1, borderTopColor: COLORS.border },
  rowLabel: { fontSize: 14, color: COLORS.textMuted },
  rowValue: { fontSize: 14, color: COLORS.text, fontWeight: '500', maxWidth: '65%', textAlign: 'right' },
  menuRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, marginHorizontal: 16, marginBottom: 8, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: COLORS.border, gap: 12 },
  menuIcon: { fontSize: 20 },
  menuLabel: { flex: 1, fontSize: 15, color: COLORS.text, fontWeight: '500' },
  menuArrow: { color: COLORS.textMuted, fontSize: 20 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 5, marginTop: 10 },
  input: { backgroundColor: COLORS.inputBg, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: COLORS.text },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  btn: { backgroundColor: COLORS.primary, borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  btnOutline: { borderWidth: 2, borderColor: COLORS.primary, borderRadius: 10, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  btnOutlineText: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', margin: 16, padding: 14, borderRadius: 12, backgroundColor: COLORS.errorBg, borderWidth: 1, borderColor: '#FECACA', gap: 8 },
  logoutIcon: { fontSize: 20 },
  logoutText: { color: COLORS.error, fontSize: 16, fontWeight: '700' },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginHorizontal: 16, marginBottom: 32, padding: 14, borderRadius: 12, backgroundColor: '#FFF1F1', borderWidth: 1, borderColor: '#FECACA', gap: 8 },
  deleteText: { color: '#7F1D1D', fontSize: 16, fontWeight: '700' },
});
