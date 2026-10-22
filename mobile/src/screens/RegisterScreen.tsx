import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../theme';
import { useUser } from '../context/UserContext';
import { useLanguage } from '../context/LanguageContext';
import { authAPI } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CRAFT_CATEGORIES = [
  'Textiles',
  'Pottery',
  'Woodwork',
  'Metalwork',
  'Paintings',
  'Leather',
  'Basketry',
  'Embroidery',
];

export default function RegisterScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const language = route.params?.language || 'hi';
  const { updateUser } = useUser();
  const { t } = useLanguage();

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [location, setLocation] = useState('');
  const [craftCategory, setCraftCategory] = useState('');
  const [experience, setExperience] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [error, setError] = useState('');
  const [locationLoading, setLocationLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleGetLocation = async () => {
    if (Platform.OS === 'web') {
      if (!navigator.geolocation) {
        setError(t('Failed to get location. Please enter manually.'));
        return;
      }
      setLocationLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const resp = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&zoom=16&addressdetails=1&namedetails=1&accept-language=en`
            );
            const data = await resp.json();
            const addr = data.address || {};
            const namedetails = data.namedetails || {};
            const displayName = (namedetails.name || data.display_name || '').split(',')[0].trim();
            const place = displayName || addr.neighbourhood || addr.suburb || addr.residential || addr.quarter || addr.city || addr.town || addr.village || addr.county || '';
            const district = addr.district || addr.state_district || '';
            const state = addr.state || '';
            const country = addr.country || '';
            const parts = [place, district, state, country].filter(Boolean);
            const unique = [...new Set(parts)];
            setLocation(unique.join(', '));
          } catch {
            setLocation(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
          }
          setLocationLoading(false);
        },
        () => {
          setError(t('Failed to get location. Please enter manually.'));
          setLocationLoading(false);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
      );
      return;
    }

    try {
      const Location = require('expo-location');
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError(t('Location permission denied'));
        setLocationLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const reverse = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      if (reverse.length > 0) {
        const r = reverse[0];
        const place = r.name || r.street || '';
        const city = r.city || r.subregion || r.district || '';
        const state = r.region || '';
        const country = r.country || '';
        const parts = [place, city, state, country].filter(Boolean);
        const unique = [...new Set(parts)];
        setLocation(unique.join(', '));
      } else {
        setLocation(`${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)}`);
      }
    } catch (err) {
      setError(t('Failed to get location. Please enter manually.'));
    } finally {
      setLocationLoading(false);
    }
  };

  const handleRegister = async () => {
    setError('');
    if (!name.trim()) { setError(t('Please enter your name')); return; }
    if (!mobile.trim() || mobile.length < 10) { setError(t('Please enter a valid 10-digit mobile number')); return; }
    if (!location.trim()) { setError(t('Please enter your location')); return; }
    if (!craftCategory) { setError(t('Please select your craft category')); return; }
    if (!experience.trim()) { setError(t('Please enter years of experience')); return; }

    setLoading(true);
    try {
      const response = await authAPI.register({
        name: name.trim(),
        phone: mobile.trim(),
        location: location.trim(),
        craft_category: craftCategory,
        experience: experience.trim(),
        language,
      });

      const { token, user: userData } = response.data;
      await AsyncStorage.setItem('auth_token', token);

      updateUser({
        id: userData.id,
        name: userData.name,
        mobile: userData.phone,
        location: userData.location,
        craftCategory: craftCategory,
        experience,
        language,
        token,
      });

      navigation.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      });
    } catch (err: any) {
      const msg = err?.response?.data?.detail || err?.message || 'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { flexGrow: 1 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>{t('Create Account')}</Text>
        <Text style={styles.subheading}>
          {t('Join thousands of artisans')}
        </Text>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>{t('Full Name')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('Enter your full name')}
              placeholderTextColor={COLORS.textSecondary}
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>{t('Mobile Number')}</Text>
            <View style={styles.phoneRow}>
              <View style={styles.countryCode}>
                <Text style={styles.countryCodeText}>+91</Text>
              </View>
              <TextInput
                style={[styles.input, styles.phoneInput]}
                placeholder="98765 43210"
                placeholderTextColor={COLORS.textSecondary}
                keyboardType="phone-pad"
                maxLength={10}
                value={mobile}
                onChangeText={setMobile}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>{t('Location')}</Text>
            <View style={styles.locationRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder={t('City or village')}
                placeholderTextColor={COLORS.textSecondary}
                value={location}
                onChangeText={setLocation}
              />
              <TouchableOpacity
                style={styles.locationButton}
                onPress={handleGetLocation}
                disabled={locationLoading}
              >
                {locationLoading ? (
                  <ActivityIndicator size="small" color={COLORS.textWhite} />
                ) : (
                  <Text style={styles.locationButtonText}>📍</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>{t('Select your craft')}</Text>
            <TouchableOpacity
              style={styles.dropdown}
              activeOpacity={0.8}
              onPress={() => setShowDropdown(!showDropdown)}
            >
              <Text
                style={[
                  styles.dropdownText,
                  !craftCategory && styles.placeholderText,
                ]}
              >
                {craftCategory || t('Select your craft')}
              </Text>
              <Text style={styles.dropdownArrow}>
                {showDropdown ? '▲' : '▼'}
              </Text>
            </TouchableOpacity>

            {showDropdown && (
              <View style={styles.dropdownList}>
                {CRAFT_CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.dropdownItem,
                      craftCategory === cat && styles.dropdownItemActive,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => {
                      setCraftCategory(cat);
                      setShowDropdown(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownItemText,
                        craftCategory === cat && styles.dropdownItemTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>{t('Years of Experience')}</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 5"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="numeric"
              value={experience}
              onChangeText={setExperience}
            />
          </View>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.primaryButton, loading && styles.disabledButton]}
          activeOpacity={0.85}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.textWhite} />
          ) : (
            <Text style={styles.primaryButtonText}>{t('Register')}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.loginLink}
          activeOpacity={0.7}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.loginLinkText}>{t('Back')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { paddingHorizontal: SPACING.xl, paddingTop: 60, paddingBottom: 60 },
  heading: { fontSize: FONTS.xl, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.xs },
  subheading: { fontSize: FONTS.md, color: COLORS.textSecondary, marginBottom: SPACING.xl },
  form: { gap: SPACING.base },
  field: { gap: SPACING.xs },
  label: { fontSize: FONTS.sm, fontWeight: '600', color: COLORS.text },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 14,
    fontSize: FONTS.base,
    color: COLORS.text,
  },
  phoneRow: { flexDirection: 'row', alignItems: 'center' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  locationButton: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  locationButtonText: { fontSize: 22 },
  countryCode: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 14,
    marginRight: SPACING.sm,
  },
  countryCodeText: { fontSize: FONTS.base, color: COLORS.text, fontWeight: '600' },
  phoneInput: { flex: 1 },
  dropdown: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownText: { fontSize: FONTS.base, color: COLORS.text },
  placeholderText: { color: COLORS.textSecondary },
  dropdownArrow: { fontSize: FONTS.xs, color: COLORS.textSecondary },
  dropdownList: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginTop: SPACING.xs,
  },
  dropdownItem: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  dropdownItemActive: { backgroundColor: COLORS.primary + '10' },
  dropdownItemText: { fontSize: FONTS.base, color: COLORS.text },
  dropdownItemTextActive: { color: COLORS.primary, fontWeight: '600' },
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.xl,
    ...SHADOWS.md,
  },
  primaryButtonText: { color: '#FFFFFF', fontSize: FONTS.base, fontWeight: '600' },
  disabledButton: { opacity: 0.5 },
  errorBox: {
    backgroundColor: COLORS.errorLight || '#FEE2E2',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.error || '#EF4444',
  },
  errorText: {
    color: COLORS.error || '#EF4444',
    fontSize: FONTS.sm,
    textAlign: 'center',
    fontWeight: '500',
  },
  loginLink: { marginTop: SPACING.lg, alignItems: 'center' },
  loginLinkText: { color: COLORS.textSecondary, fontSize: FONTS.sm },
});
