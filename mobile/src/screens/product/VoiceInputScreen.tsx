import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Audio } from 'expo-av';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../theme';
import { voiceAPI } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

export default function VoiceInputScreen({ navigation }: any) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const { t } = useLanguage();
  const recordingRef = useRef<Audio.Recording | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(t('Permission Required'), t('Microphone permission is needed for voice input.'));
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      recordingRef.current = recording;
      setIsRecording(true);
      setRecordingDuration(0);

      timerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert(t('Error'), t('Failed to start recording. Please try again.'));
    }
  };

  const stopRecording = async () => {
    if (!recordingRef.current) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setIsRecording(false);
    await recordingRef.current.stopAndUnloadAsync();
    const uri = recordingRef.current.getURI();
    recordingRef.current = null;

    if (uri) {
      await transcribeAudio(uri);
    }
  };

  const transcribeAudio = async (uri: string) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', {
        uri,
        name: 'recording.m4a',
        type: 'audio/m4a',
      } as any);

      const response = await voiceAPI.generateCatalog(formData, 'hi', 'textiles');
      const data = response.data;
      setResult({
        name: data.product_name,
        description: data.description_en || data.description_hi,
        category: data.category || 'Handicraft',
        material: 'Traditional materials',
        seo_keywords: data.seo_keywords || [],
      });
      setText(data.transcription || text);
    } catch (error) {
      Alert.alert(t('Error'), t('Failed to transcribe audio. You can type instead.'));
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!text.trim()) {
      Alert.alert(t('Required'), t('Please describe your product first.'));
      return;
    }

    setLoading(true);
    try {
      const response = await voiceAPI.textToCatalog(text.trim(), 'hi', 'textiles');
      setResult({
        name: response.data.product_name,
        description: response.data.description_en || response.data.description_hi,
        category: response.data.category || 'Handicraft',
        material: 'Traditional materials',
        seo_keywords: response.data.seo_keywords || [],
      });
    } catch (error) {
      Alert.alert(t('Error'), t('Failed to generate catalog. Please try again.'), [
        { text: t('Retry'), onPress: handleGenerate },
        { text: t('Cancel'), style: 'cancel' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    navigation.navigate('AIProcessing', { catalogResult: result, text });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← {t('Back')}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{t('Describe Your Product')}</Text>
        <Text style={styles.subtitle}>{t('Speak or type about your product')}</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.flex} contentContainerStyle={[styles.scrollContent, { flexGrow: 1 }]}>
          <TouchableOpacity
            style={[styles.recordButton, isRecording && styles.recordButtonActive]}
            onPress={isRecording ? stopRecording : startRecording}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={[styles.recordIcon, isRecording && styles.recordIconActive]}>
              {isRecording ? '⏹' : '🎙️'}
            </Text>
            <Text style={[styles.recordLabel, isRecording && styles.recordLabelActive]}>
              {isRecording ? t('Stop Recording') + ` (${formatDuration(recordingDuration)})` : t('Tap to Record')}
            </Text>
            {isRecording && <View style={styles.recordingPulse} />}
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>{t('or')}</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>{t('Product Description')}</Text>
            <TextInput
              style={styles.textInput}
              multiline
              numberOfLines={5}
              placeholder={t('Describe your product here...')}
              placeholderTextColor={COLORS.textLight}
              value={text}
              onChangeText={setText}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{text.length}/500</Text>
          </View>

          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.accent} />
              <Text style={styles.loadingText}>{t('Generating your catalog...')}</Text>
              <Text style={styles.loadingSubtext}>{t('AI is crafting your product description')}</Text>
            </View>
          )}

          {result && !loading && (
            <View style={styles.resultCard}>
              <Text style={styles.resultTitle}>{t('Generated Catalog')}</Text>
              <View style={styles.resultField}>
                <Text style={styles.fieldLabel}>{t('Product Name')}</Text>
                <Text style={styles.fieldValue}>{result.name}</Text>
              </View>
              <View style={styles.resultField}>
                <Text style={styles.fieldLabel}>{t('Category')}</Text>
                <Text style={styles.fieldValue}>{result.category}</Text>
              </View>
              <View style={styles.resultField}>
                <Text style={styles.fieldLabel}>{t('Description')}</Text>
                <Text style={styles.fieldValue}>{result.description}</Text>
              </View>
              {result.seo_keywords?.length > 0 && (
                <View style={styles.resultField}>
                  <Text style={styles.fieldLabel}>{t('Keywords')}</Text>
                  <Text style={styles.fieldValue}>{result.seo_keywords.join(', ')}</Text>
                </View>
              )}
            </View>
          )}

          <View style={styles.tipsSection}>
            <Text style={styles.tipsTitle}>{t('Tips for better results:')}</Text>
            <Text style={styles.tipItem}>• {t('Mention the material used')}</Text>
            <Text style={styles.tipItem}>• {t('Describe the crafting technique')}</Text>
            <Text style={styles.tipItem}>• {t('Include size and color details')}</Text>
            <Text style={styles.tipItem}>• {t('Share the origin or inspiration')}</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.bottomBar}>
        {result && !loading ? (
          <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
            <Text style={styles.continueButtonText}>{t('Continue →')}</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.generateButton, (!text.trim() || loading) && styles.disabledButton]}
            onPress={handleGenerate}
            disabled={!text.trim() || loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.textWhite} />
            ) : (
              <Text style={styles.generateButtonText}>{t('Generate Catalog')}</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  backButton: {
    marginBottom: SPACING.md,
  },
  backText: {
    color: COLORS.textWhite,
    fontSize: FONTS.md,
  },
  title: {
    fontSize: FONTS.xl,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONTS.md,
    color: COLORS.textWhite,
    opacity: 0.85,
  },
  scrollContent: {
    padding: SPACING.base,
    flexGrow: 1,
  },
  recordButton: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.base,
    borderWidth: 2,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
  },
  recordButtonActive: {
    backgroundColor: COLORS.error + '10',
    borderColor: COLORS.error,
  },
  recordIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  recordIconActive: {
    fontSize: 48,
  },
  recordLabel: {
    fontSize: FONTS.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  recordLabelActive: {
    color: COLORS.error,
  },
  recordingPulse: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.error,
    opacity: 0.8,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.base,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    marginHorizontal: SPACING.md,
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
  },
  inputSection: {
    marginBottom: SPACING.base,
  },
  inputLabel: {
    fontSize: FONTS.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  textInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: FONTS.base,
    color: COLORS.text,
    minHeight: 120,
    ...SHADOWS.sm,
  },
  charCount: {
    fontSize: FONTS.xs,
    color: COLORS.textLight,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.base,
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONTS.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  loadingSubtext: {
    marginTop: SPACING.xs,
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
  },
  resultCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.base,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.success,
    ...SHADOWS.md,
  },
  resultTitle: {
    fontSize: FONTS.lg,
    fontWeight: 'bold',
    color: COLORS.success,
    marginBottom: SPACING.md,
  },
  resultField: {
    marginBottom: SPACING.md,
  },
  fieldLabel: {
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    fontWeight: '500',
  },
  fieldValue: {
    fontSize: FONTS.md,
    color: COLORS.text,
    lineHeight: 22,
  },
  tipsSection: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
  },
  tipsTitle: {
    fontSize: FONTS.sm,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  tipItem: {
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  bottomBar: {
    padding: SPACING.base,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  generateButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  disabledButton: {
    opacity: 0.5,
  },
  generateButtonText: {
    color: COLORS.textWhite,
    fontSize: FONTS.lg,
    fontWeight: 'bold',
  },
  continueButton: {
    backgroundColor: COLORS.success,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  continueButtonText: {
    color: COLORS.textWhite,
    fontSize: FONTS.lg,
    fontWeight: 'bold',
  },
});
