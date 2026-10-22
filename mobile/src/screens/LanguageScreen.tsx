import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../theme';
import { useLanguage } from '../context/LanguageContext';

const LANGUAGES = [
  { code: 'hi', label: 'हिंदी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'en', label: 'English' },
  { code: 'mr', label: 'मराठी' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'മലയാളം' },
];

export default function LanguageScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const changeMode = route.params?.changeMode || false;
  const [selected, setSelected] = useState<string | null>(null);
  const { t, setLanguage } = useLanguage();

  const handleContinue = () => {
    if (selected) {
      setLanguage(selected as any);
      if (changeMode) {
        navigation.goBack();
      } else {
        navigation.navigate('Register', { language: selected });
      }
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { flexGrow: 1 }]}
        showsVerticalScrollIndicator={false}
      >
        {changeMode && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: SPACING.lg }}>
            <Text style={{ color: COLORS.primary, fontSize: FONTS.md, fontWeight: '600' }}>← Back</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.title}>{changeMode ? t('Change Language') : 'अपनी भाषा चुनें'}</Text>
        <Text style={styles.titleSub}>{changeMode ? t('Select your preferred language') : t('Choose your language')}</Text>

        <View style={styles.grid}>
          {LANGUAGES.map((lang) => {
            const isActive = selected === lang.code;
            return (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.languageCard,
                  isActive && styles.languageCardActive,
                ]}
                activeOpacity={0.75}
                onPress={() => setSelected(lang.code)}
              >
                <Text
                  style={[
                    styles.languageLabel,
                    isActive && styles.languageLabelActive,
                  ]}
                >
                  {lang.label}
                </Text>
                {isActive && <Text style={styles.check}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.noteContainer}>
          <Text style={styles.noteText}>
            🎙️ {t('You can speak to Vishwas in your language')}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            !selected && styles.continueButtonDisabled,
          ]}
          activeOpacity={0.85}
          onPress={handleContinue}
          disabled={!selected}
        >
          <Text style={styles.continueButtonText}>{t('Continue')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: 60,
    paddingBottom: 100,
  },
  title: {
    fontSize: FONTS.xxl,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  titleSub: {
    fontSize: FONTS.lg,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.xl,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    justifyContent: 'center',
  },
  languageCard: {
    width: '47%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.base,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    ...SHADOWS.md,
  },
  languageCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#EEF2F7',
  },
  languageLabel: {
    fontSize: FONTS.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  languageLabelActive: {
    color: COLORS.primary,
  },
  check: {
    marginTop: SPACING.xs,
    fontSize: FONTS.sm,
    color: COLORS.primary,
    fontWeight: '700',
  },
  noteContainer: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    alignItems: 'center',
    ...SHADOWS.md,
  },
  noteText: {
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: SPACING.xl,
    paddingBottom: 40,
    paddingTop: SPACING.base,
    backgroundColor: COLORS.background,
  },
  continueButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    ...SHADOWS.md,
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: FONTS.base,
    fontWeight: '600',
  },
});
