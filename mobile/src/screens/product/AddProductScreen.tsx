import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../theme';
import { useLanguage } from '../../context/LanguageContext';
import { voiceAPI } from '../../services/api';

interface ProductDetails {
  material: string;
  craftMethod: string;
  sizeDimensions: string;
  designFeatures: string;
  timeCraftDetails: string;
}

const DETAIL_FIELDS = [
  { key: 'material' as const, label: 'Material', icon: '🧵', hint: 'e.g. Cotton, Silk, Clay, Wood' },
  { key: 'craftMethod' as const, label: 'Crafting Method', icon: '🔨', hint: 'e.g. Handloom weaving, Pottery' },
  { key: 'sizeDimensions' as const, label: 'Size & Dimensions', icon: '📐', hint: 'e.g. 6ft x 4ft, Large' },
  { key: 'designFeatures' as const, label: 'Design & Key Features', icon: '✨', hint: 'e.g. Floral pattern, Red & gold' },
  { key: 'timeCraftDetails' as const, label: 'Time & Craft Details', icon: '⏱️', hint: 'e.g. Takes 3 days, Natural dyes' },
];

export default function AddProductScreen({ navigation }: any) {
  const { t } = useLanguage();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [details, setDetails] = useState<ProductDetails>({
    material: '',
    craftMethod: '',
    sizeDimensions: '',
    designFeatures: '',
    timeCraftDetails: '',
  });
  const [recordingField, setRecordingField] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [loading, setLoading] = useState(false);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const hasAnyDetails = Object.values(details).some((v) => v.trim());

  const buildDescription = (): string => {
    const parts: string[] = [];
    if (details.material) parts.push(`Material: ${details.material}`);
    if (details.craftMethod) parts.push(`Craft: ${details.craftMethod}`);
    if (details.sizeDimensions) parts.push(`Size: ${details.sizeDimensions}`);
    if (details.designFeatures) parts.push(`Design: ${details.designFeatures}`);
    if (details.timeCraftDetails) parts.push(`Details: ${details.timeCraftDetails}`);
    return parts.join('. ');
  };

  const startRecording = async (fieldKey: string) => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(t('Permission Required'), t('Microphone permission is needed for voice input.'));
        return;
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      recordingRef.current = recording;
      setRecordingField(fieldKey);
      setRecordingDuration(0);
      timerRef.current = setInterval(() => setRecordingDuration((p) => p + 1), 1000);
    } catch {
      Alert.alert(t('Error'), t('Failed to start recording.'));
    }
  };

  const stopRecording = async (fieldKey: string) => {
    if (!recordingRef.current) return;
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    setRecordingField(null);
    await recordingRef.current.stopAndUnloadAsync();
    const uri = recordingRef.current.getURI();
    recordingRef.current = null;
    if (uri) await transcribeForField(uri, fieldKey);
  };

  const transcribeForField = async (uri: string, fieldKey: string) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', { uri, name: 'recording.m4a', type: 'audio/m4a' } as any);
      const res = await voiceAPI.transcribe(formData);
      const transcribed = res.data?.transcription || res.data?.text || '';
      if (transcribed) {
        setDetails((prev) => ({ ...prev, [fieldKey]: prev[fieldKey as keyof ProductDetails] ? prev[fieldKey as keyof ProductDetails] + ' ' + transcribed : transcribed }));
      }
    } catch {
      Alert.alert(t('Error'), t('Could not transcribe. Please type instead.'));
    } finally {
      setLoading(false);
    }
  };

  const handleCamera = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(t('Permission Required'), t('Camera permission is needed.'));
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8, allowsEditing: true });
      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert(t('Error'), t('Failed to capture image.'));
    }
  };

  const handleGallery = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(t('Permission Required'), t('Media library permission is needed.'));
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8, allowsEditing: true });
      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert(t('Error'), t('Failed to pick image.'));
    }
  };

  const handleContinue = () => {
    if (!imageUri) return;
    const extraDetails = hasAnyDetails ? buildDescription() : '';
    navigation.navigate('AIProcessing', { imageUri, extraDetails });
  };

  const handleRemoveImage = () => {
    setImageUri(null);
    setDetails({ material: '', craftMethod: '', sizeDimensions: '', designFeatures: '', timeCraftDetails: '' });
  };

  const formatDuration = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  if (!imageUri) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backText}>← {t('Back')}</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{t('Add New Product')}</Text>
          <Text style={styles.subtitle}>{t('Capture or upload your craft')}</Text>
        </View>

        <View style={styles.pickSection}>
          <TouchableOpacity style={styles.pickCard} onPress={handleCamera} activeOpacity={0.7}>
            <Text style={styles.pickIcon}>📷</Text>
            <Text style={styles.pickLabel}>{t('Take a Photo')}</Text>
            <Text style={styles.pickHint}>{t('Capture your craft with AI enhancement')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pickCard} onPress={handleGallery} activeOpacity={0.7}>
            <Text style={styles.pickIcon}>📁</Text>
            <Text style={styles.pickLabel}>{t('Upload from Gallery')}</Text>
            <Text style={styles.pickHint}>{t('Choose an existing photo')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>{t('Our AI will help create a professional catalog')}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleRemoveImage} style={styles.backButton}>
          <Text style={styles.backText}>← {t('Change Photo')}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{t('Product Details')}</Text>
        <Text style={styles.subtitle}>{t('Add details to improve AI description')}</Text>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={styles.flex} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.imagePreview}>
            <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="contain" />
            <TouchableOpacity style={styles.removeImageBtn} onPress={handleRemoveImage}>
              <Text style={styles.removeImageText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.detailSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('Product Details')}</Text>
              <Text style={styles.sectionHint}>{t('Optional — helps AI create a better description')}</Text>
            </View>

            {DETAIL_FIELDS.map((field) => {
              const isRecording = recordingField === field.key;
              return (
                <View key={field.key} style={styles.fieldCard}>
                  <View style={styles.fieldHeader}>
                    <Text style={styles.fieldIcon}>{field.icon}</Text>
                    <Text style={styles.fieldLabel}>{t(field.label)}</Text>
                    <TouchableOpacity
                      style={[styles.micButton, isRecording && styles.micButtonActive]}
                      onPress={() => isRecording ? stopRecording(field.key) : startRecording(field.key)}
                    >
                      <Text style={styles.micIcon}>{isRecording ? '⏹' : '🎙️'}</Text>
                    </TouchableOpacity>
                  </View>
                  <TextInput
                    style={styles.fieldInput}
                    placeholder={t(field.hint)}
                    placeholderTextColor={COLORS.textLight}
                    value={details[field.key]}
                    onChangeText={(txt) => setDetails((prev) => ({ ...prev, [field.key]: txt }))}
                  />
                  {isRecording && (
                    <View style={styles.recordingBadge}>
                      <View style={styles.recordingDot} />
                      <Text style={styles.recordingText}>{t('Recording')} {formatDuration(recordingDuration)}</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.continueBtn} onPress={handleContinue} activeOpacity={0.85}>
          <Text style={styles.continueBtnText}>{t('Continue →')}</Text>
        </TouchableOpacity>
        <Text style={styles.bottomHint}>{t('Details are optional — AI will analyze the image')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  header: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  backButton: { marginBottom: SPACING.md },
  backText: { color: COLORS.textWhite, fontSize: FONTS.md },
  title: { fontSize: FONTS.xl, fontWeight: 'bold', color: COLORS.textWhite, marginBottom: SPACING.xs },
  subtitle: { fontSize: FONTS.md, color: COLORS.textWhite, opacity: 0.85 },

  pickSection: {
    flex: 1,
    padding: SPACING.base,
    gap: SPACING.base,
    justifyContent: 'center',
  },
  pickCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    ...SHADOWS.md,
  },
  pickIcon: { fontSize: 48, marginBottom: SPACING.md },
  pickLabel: { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.xs },
  pickHint: { fontSize: FONTS.sm, color: COLORS.textSecondary, textAlign: 'center' },

  footer: { padding: SPACING.base },
  footerText: { fontSize: FONTS.sm, color: COLORS.textSecondary, textAlign: 'center', fontStyle: 'italic' },

  scrollContent: { padding: SPACING.base, paddingBottom: 20 },

  imagePreview: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    height: 300,
    backgroundColor: COLORS.surfaceAlt,
    ...SHADOWS.md,
  },
  previewImage: { width: '100%', height: '100%' },
  removeImageBtn: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeImageText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  detailSection: { marginBottom: SPACING.base },
  sectionHeader: { marginBottom: SPACING.md },
  sectionTitle: { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.text },
  sectionHint: { fontSize: FONTS.sm, color: COLORS.textSecondary, marginTop: 2 },

  fieldCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.sm,
  },
  fieldHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  fieldIcon: { fontSize: 18, marginRight: SPACING.sm },
  fieldLabel: { flex: 1, fontSize: FONTS.md, fontWeight: '600', color: COLORS.text },
  micButton: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border,
  },
  micButtonActive: { backgroundColor: COLORS.error + '15', borderColor: COLORS.error },
  micIcon: { fontSize: 16 },
  fieldInput: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: FONTS.md,
    color: COLORS.text,
    borderWidth: 1, borderColor: COLORS.border,
  },
  recordingBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: SPACING.sm },
  recordingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.error },
  recordingText: { fontSize: FONTS.xs, color: COLORS.error, fontWeight: '600' },

  bottomBar: {
    padding: SPACING.base,
    paddingBottom: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  continueBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    ...SHADOWS.colored,
  },
  continueBtnText: { color: COLORS.textWhite, fontSize: FONTS.md, fontWeight: '700' },
  bottomHint: { fontSize: FONTS.xs, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.sm },
});
