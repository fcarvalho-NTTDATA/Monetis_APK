import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

export default function SettingsScreen({ navigation }) {
  const { user, logout, deleteAccount } = useAuth();

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: async () => { await logout(); navigation.replace('Auth'); } },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all data from the MONETIS server. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deleteAccount();
            navigation.replace('Auth');
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        }},
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase()}{user?.surname?.[0]?.toUpperCase()}</Text>
        </View>
        <Text style={styles.profileName}>{user?.name} {user?.surname}</Text>
        <Text style={styles.profileEmail}>{user?.email}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        <InfoRow label="Name" value={`${user?.name} ${user?.surname}`} />
        <InfoRow label="Email" value={user?.email} />
        <InfoRow label="Phone" value={user?.phone} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Address</Text>
        <InfoRow label="Street" value={user?.street} />
        <InfoRow label="Postal Code" value={user?.postal} />
        <InfoRow label="City" value={user?.city} />
        <InfoRow label="Country" value={user?.country} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App</Text>
        <SettingRow icon="📋" label="Terms of Service" />
        <SettingRow icon="🔒" label="Privacy Policy" />
        <SettingRow icon="ℹ️" label="About MONETIS" value="v1.0.0" />
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutIcon}>🚪</Text>
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount}>
        <Text style={styles.logoutIcon}>🗑️</Text>
        <Text style={styles.deleteText}>Delete Account</Text>
      </TouchableOpacity>
    </ScrollView>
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

function SettingRow({ icon, label, value }) {
  return (
    <TouchableOpacity style={styles.row}>
      <Text style={styles.rowIcon}>{icon}</Text>
      <Text style={[styles.rowLabel, { flex: 1 }]}>{label}</Text>
      {value && <Text style={styles.rowValue}>{value}</Text>}
      <Text style={styles.rowArrow}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: 40 },
  profileCard: {
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 28,
  },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)',
  },
  avatarText: { color: '#fff', fontSize: 26, fontWeight: '800' },
  profileName: { color: '#fff', fontSize: 20, fontWeight: '800', marginBottom: 4 },
  profileEmail: { color: 'rgba(255,255,255,0.75)', fontSize: 14 },
  section: { margin: 16, backgroundColor: COLORS.white, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border },
  sectionTitle: {
    fontSize: 13, fontWeight: '700', color: COLORS.textMuted,
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 13,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  rowIcon: { fontSize: 18, marginRight: 12 },
  rowLabel: { fontSize: 14, color: COLORS.text, fontWeight: '500' },
  rowValue: { fontSize: 14, color: COLORS.textSecondary, marginLeft: 'auto' },
  rowArrow: { color: COLORS.textMuted, fontSize: 20, marginLeft: 8 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    margin: 16, padding: 14, borderRadius: 12,
    backgroundColor: COLORS.errorBg, borderWidth: 1, borderColor: '#FECACA', gap: 8,
  },
  logoutIcon: { fontSize: 20 },
  logoutText: { color: COLORS.error, fontSize: 16, fontWeight: '700' },
  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginHorizontal: 16, marginBottom: 32, padding: 14, borderRadius: 12,
    backgroundColor: '#FFF1F1', borderWidth: 1, borderColor: '#FECACA', gap: 8,
  },
  deleteText: { color: '#7F1D1D', fontSize: 16, fontWeight: '700' },
});
