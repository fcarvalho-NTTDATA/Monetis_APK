import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { COLORS } from '../theme';

const FEATURES = [
  {
    icon: '📊',
    title: 'Real-time Analytics',
    desc: 'Track your spending habits and monitor account activity with detailed insights, interactive reports, and data-driven recommendations.',
  },
  {
    icon: '⚡',
    title: 'Instant Transfers',
    desc: 'Send and receive money instantly between accounts with zero fees, ensuring fast and secure transactions whenever you need them.',
  },
  {
    icon: '🔒',
    title: 'Bank-grade Security',
    desc: 'Protection with state-of-the-art encryption, multi-factor authentication, and real-time fraud detection.',
  },
  {
    icon: '🤖',
    title: 'Test Automation Focus',
    desc: 'Learn, experiment, and implement test automation tools. Get familiar with the whole process.',
  },
];

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={styles.nav}>
        <Text style={styles.logo}>MONETIS</Text>
        <View style={styles.navLinks}>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.navLink}>Log in</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navBtn} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.navBtnText}>Get Started</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.heroTag}>🏦 Secure Banking Platform</Text>
          <Text style={styles.heroTitle}>Banking made{'\n'}simple</Text>
          <Text style={styles.heroDesc}>
            A secure and user-friendly testing platform for managing finances — ideal for test automators.
          </Text>
          <TouchableOpacity style={styles.heroBtn} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.heroBtnText}>Start your journey →</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.features}>
          <Text style={styles.sectionTitle}>Everything you need</Text>
          <Text style={styles.sectionSub}>Powerful tools to manage your finances</Text>
          {FEATURES.map((f, i) => (
            <View key={i} style={styles.featureCard}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <Text style={styles.featureTitle}>{f.title}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
          ))}
        </View>

        <View style={styles.cta}>
          <Text style={styles.ctaTitle}>Ready to get started?</Text>
          <Text style={styles.ctaDesc}>Join thousands of users managing their finances with MONETIS</Text>
          <TouchableOpacity style={styles.ctaBtn} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.ctaBtnText}>Get Started Now</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerLogo}>MONETIS</Text>
          <Text style={styles.footerText}>© 2026 MONETIS. All rights reserved.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  nav: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: { color: '#fff', fontSize: 24, fontWeight: '900', letterSpacing: 2 },
  navLinks: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  navLink: { color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: '500' },
  navBtn: { backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  navBtnText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },

  hero: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 56,
  },
  heroTag: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginBottom: 12 },
  heroTitle: { color: '#fff', fontSize: 42, fontWeight: '900', lineHeight: 50, marginBottom: 16 },
  heroDesc: { color: 'rgba(255,255,255,0.85)', fontSize: 16, lineHeight: 26, marginBottom: 28 },
  heroBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  heroBtnText: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },

  features: { padding: 24, backgroundColor: COLORS.background },
  sectionTitle: { fontSize: 26, fontWeight: '800', color: COLORS.text, marginBottom: 6, textAlign: 'center' },
  sectionSub: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 24 },
  featureCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  featureIcon: { fontSize: 28, marginBottom: 10 },
  featureTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  featureDesc: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 22 },

  cta: {
    backgroundColor: COLORS.primary,
    margin: 24,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
  },
  ctaTitle: { color: '#fff', fontSize: 22, fontWeight: '800', marginBottom: 8, textAlign: 'center' },
  ctaDesc: { color: 'rgba(255,255,255,0.8)', fontSize: 14, textAlign: 'center', marginBottom: 20, lineHeight: 22 },
  ctaBtn: { backgroundColor: '#fff', paddingHorizontal: 28, paddingVertical: 13, borderRadius: 10 },
  ctaBtnText: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },

  footer: { alignItems: 'center', paddingVertical: 28, borderTopWidth: 1, borderTopColor: COLORS.border },
  footerLogo: { fontSize: 18, fontWeight: '900', color: COLORS.primary, letterSpacing: 1, marginBottom: 6 },
  footerText: { color: COLORS.textMuted, fontSize: 13 },
});
