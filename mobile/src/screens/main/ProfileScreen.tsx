import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../theme';
import { useUser } from '../../context/UserContext';
import { useNavigation } from '@react-navigation/native';
import { useLanguage } from '../../context/LanguageContext';

export default function ProfileScreen() {
  const { user, updateUser, logout } = useUser();
  const navigation = useNavigation<any>();
  const { t } = useLanguage();
  const displayName = user.name || t('Artisan');
  const initial = displayName.charAt(0).toUpperCase();

  const handleLogout = () => {
    logout();
    navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  };

  const stats = [
    { label: t('Products'), value: `${user.products?.length || 0}` },
    { label: t('Orders'), value: '0' },
    { label: t('Views'), value: '0' },
    { label: t('Rating'), value: '—' },
  ];

  const sections = [
    { icon: '🧵', title: t('My Craft'), desc: user.craftCategory || t('Not set') },
    { icon: '📖', title: t('My Story'), desc: `${t('Artisan from')} ${user.location || t('India')}` },
    { icon: '🏆', title: t('Certifications'), desc: t('MSME Registered') },
    { icon: '⚙️', title: t('Settings'), desc: t('Account, notifications, language preferences') },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
      <View style={styles.headerCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.craft}>{user.craftCategory || t('Artisan')}</Text>
        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>
          <Text style={styles.locationText}>{user.location || t('India')}</Text>
        </View>
        {user.experience && (
          <Text style={styles.experience}>{user.experience} {t('years of craft')}</Text>
        )}
      </View>

      <View style={styles.statsRow}>
        {stats.map((stat, index) => (
          <View key={index} style={styles.statCard}>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {sections.map((section, index) => (
        <TouchableOpacity key={index} style={styles.sectionCard} activeOpacity={0.7}>
          <Text style={styles.sectionIcon}>{section.icon}</Text>
          <View style={styles.sectionTextWrap}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionDesc}>{section.desc}</Text>
          </View>
          <Text style={styles.sectionArrow}>›</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={styles.sectionCard}
        activeOpacity={0.7}
        onPress={() => navigation.navigate('Language', { changeMode: true })}
      >
        <Text style={styles.sectionIcon}>🌐</Text>
        <View style={styles.sectionTextWrap}>
          <Text style={styles.sectionTitle}>{t('Change Language')}</Text>
          <Text style={styles.sectionDesc}>{t('Switch app language')}</Text>
        </View>
        <Text style={styles.sectionArrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.sectionCard, { borderColor: COLORS.error || '#EF4444' }]}
        activeOpacity={0.7}
        onPress={handleLogout}
      >
        <Text style={styles.sectionIcon}>🚪</Text>
        <View style={styles.sectionTextWrap}>
          <Text style={[styles.sectionTitle, { color: COLORS.error || '#EF4444' }]}>{t('Logout')}</Text>
          <Text style={styles.sectionDesc}>{t('Sign out of your account')}</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },

  headerCard: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.base,
    marginTop: SPACING.xl,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.xl,
    ...SHADOWS.md,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: FONTS.title, fontWeight: '700', color: COLORS.textWhite },
  name: {
    fontSize: FONTS.xl,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  craft: { fontSize: FONTS.md, color: COLORS.accent, marginTop: SPACING.xs },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  locationIcon: { fontSize: 14, marginRight: SPACING.xs },
  locationText: { fontSize: FONTS.sm, color: COLORS.textSecondary },
  experience: { fontSize: FONTS.sm, color: COLORS.accent, marginTop: SPACING.xs, fontWeight: '500' },

  statsRow: {
    flexDirection: 'row',
    marginHorizontal: SPACING.sm,
    marginTop: SPACING.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    margin: SPACING.xs,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  statValue: { fontSize: FONTS.xl, fontWeight: '700', color: COLORS.primary },
  statLabel: { fontSize: FONTS.xs, color: COLORS.textSecondary, marginTop: 2 },

  sectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.base,
    marginTop: SPACING.md,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    ...SHADOWS.sm,
  },
  sectionIcon: { fontSize: 24, marginRight: SPACING.md },
  sectionTextWrap: { flex: 1 },
  sectionTitle: { fontSize: FONTS.md, fontWeight: '600', color: COLORS.text },
  sectionDesc: {
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  sectionArrow: { fontSize: 24, color: COLORS.textSecondary },

  bottomSpacer: { height: 100 },
});
