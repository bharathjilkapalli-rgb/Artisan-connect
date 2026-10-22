import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Image,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../theme';
import { useLanguage } from '../context/LanguageContext';

const LANGUAGES = [
  { code: 'hi', label: 'हिंदी', sub: 'Hindi' },
  { code: 'en', label: 'English', sub: 'English' },
  { code: 'ta', label: 'தமிழ்', sub: 'Tamil' },
  { code: 'te', label: 'తెలుగు', sub: 'Telugu' },
  { code: 'bn', label: 'বাংলা', sub: 'Bengali' },
  { code: 'mr', label: 'मराठी', sub: 'Marathi' },
  { code: 'kn', label: 'ಕನ್ನಡ', sub: 'Kannada' },
  { code: 'ml', label: 'മലയാളം', sub: 'Malayalam' },
];

export default function WelcomeScreen() {
  const navigation = useNavigation<any>();
  const { t, language, setLanguage } = useLanguage();
  const [langModal, setLangModal] = useState(false);

  const currentLang = LANGUAGES.find((l) => l.code === language);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <TouchableOpacity style={styles.langButton} onPress={() => setLangModal(true)} activeOpacity={0.7}>
        <View style={styles.langIconWrap}>
          <Text style={styles.langIconText}>अ</Text>
        </View>
      </TouchableOpacity>

      <Modal visible={langModal} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setLangModal(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{t('Choose your language')}</Text>
            <View style={styles.langGrid}>
              {LANGUAGES.map((lang) => (
                <TouchableOpacity
                  key={lang.code}
                  style={[styles.langOption, language === lang.code && styles.langOptionActive]}
                  onPress={() => { setLanguage(lang.code as any); setLangModal(false); }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.langNative, language === lang.code && styles.langNativeActive]}>{lang.label}</Text>
                  <Text style={styles.langSub}>{lang.sub}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      <View style={styles.content}>
        <View style={styles.brandContainer}>
          <View style={styles.logoWrapper}>
            <Image
              source={require('../../assets/logo1.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>{t('Vishwas')}</Text>
          <Text style={styles.subtitle}>{t('Your AI Business Assistant')}</Text>
        </View>

        <View style={styles.taglineContainer}>
          <View style={styles.taglineRule} />
          <Text style={styles.tagline}>
            {t('Turn your craft into a digital business.')}
          </Text>
          <View style={styles.taglineRule} />
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.primaryButton}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.primaryButtonText}>{t('Get Started')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.textButton}
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.textButtonText}>{t('I already have an account')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: 80,
    paddingBottom: 50,
  },
  langButton: {
    position: 'absolute',
    top: 56,
    right: SPACING.xl,
    zIndex: 10,
  },
  langIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  langIconText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textWhite,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandContainer: {
    alignItems: 'center',
  },
  logoWrapper: {
    marginBottom: SPACING.xl,
  },
  logo: {
    width: 160,
    height: 160,
  },
  title: {
    fontSize: 40,
    fontWeight: '300',
    color: COLORS.text,
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  subtitle: {
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    fontWeight: '400',
  },
  taglineContainer: {
    marginTop: SPACING.xxxl,
    alignItems: 'center',
    gap: SPACING.md,
  },
  taglineRule: {
    width: 40,
    height: 1,
    backgroundColor: COLORS.primary,
    opacity: 0.2,
  },
  tagline: {
    fontSize: FONTS.base,
    color: COLORS.accent,
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 24,
    fontStyle: 'italic',
  },
  footer: {
    gap: SPACING.md,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    ...SHADOWS.colored,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: FONTS.base,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  textButton: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  textButtonText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sm,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    width: '100%',
    maxWidth: 360,
  },
  modalTitle: {
    fontSize: FONTS.lg,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  langGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  langOption: {
    width: '47%',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  langOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '08',
  },
  langNative: {
    fontSize: FONTS.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  langNativeActive: {
    color: COLORS.primary,
  },
  langSub: {
    fontSize: FONTS.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
