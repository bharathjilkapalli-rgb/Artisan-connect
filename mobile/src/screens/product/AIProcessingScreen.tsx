import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Image,
  Easing,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../theme';
import { useLanguage } from '../../context/LanguageContext';
import { imageAPI } from '../../services/api';

function normalizeProduct(raw: any) {
  return {
    product_name: raw.product_name || raw.name || 'Handcrafted Product',
    name: raw.product_name || raw.name || 'Handcrafted Product',
    description_en: raw.description_en || raw.description || '',
    description: raw.description_en || raw.description || '',
    description_hi: raw.description_hi || '',
    category: raw.category || 'textiles',
    materials: raw.materials || (raw.material ? [raw.material] : []),
    material: raw.material || (raw.materials ? raw.materials.join(', ') : ''),
    seo_keywords: raw.seo_keywords || [],
    craft: raw.craft || 'Handmade',
    origin: raw.origin || 'India',
    suggested_price: raw.suggested_price || '1,900',
  };
}

const STEP_OVERLAYS = [
  { label: 'Scanning image...', bg: 'rgba(26,107,79,0.08)' },
  { label: 'Enhancing colors...', bg: 'rgba(224,122,95,0.10)' },
  { label: 'Writing description...', bg: 'rgba(26,107,79,0.06)' },
  { label: 'Adding SEO tags...', bg: 'rgba(200,155,60,0.08)' },
  { label: 'Finalizing...', bg: 'rgba(26,107,79,0.12)' },
];

export default function AIProcessingScreen({ route, navigation }: any) {
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [progress] = useState(new Animated.Value(0));
  const [scanLine] = useState(new Animated.Value(0));
  const [pulseAnim] = useState(new Animated.Value(1));
  const [currentOverlay, setCurrentOverlay] = useState(0);
  const { imageUri, catalogResult, text, extraDetails } = route.params || {};
  const { t, language } = useLanguage();

  const STEPS = [
    t('Analyzing your product image'),
    t('Identifying craft & materials'),
    t('Creating product description'),
    t('Generating SEO keywords'),
    t('Suggesting category & price'),
  ];

  useEffect(() => {
    const scanLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLine, { toValue: 1, duration: 1800, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(scanLine, { toValue: 0, duration: 1800, easing: Easing.linear, useNativeDriver: true }),
      ])
    );
    scanLoop.start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    pulseLoop.start();

    return () => { scanLoop.stop(); pulseLoop.stop(); };
  }, []);

  useEffect(() => {
    let stepIndex = 0;
    let finalCatalog: any = null;

    const processSteps = async () => {
      if (imageUri) {
        try {
          const formData = new FormData();
          formData.append('file', {
            uri: imageUri,
            name: 'product.jpg',
            type: 'image/jpeg',
          } as any);

          setCompletedSteps([0]);
          setCurrentOverlay(0);
          Animated.timing(progress, {
            toValue: 1 / STEPS.length,
            duration: 300,
            useNativeDriver: false,
          }).start();

          const response = await imageAPI.analyze(formData, language, extraDetails || '');
          finalCatalog = normalizeProduct(response.data.catalog);
        } catch (e: any) {
          console.log('Image analysis failed:', e?.message || e);
        }
      }

      if (!finalCatalog && (text || extraDetails)) {
        try {
          const { voiceAPI } = await import('../../services/api');
          const catalogText = text || extraDetails;
          const response = await voiceAPI.textToCatalog(catalogText, language, 'textiles');
          finalCatalog = normalizeProduct(response.data);
        } catch (e: any) {
          console.log('Text catalog failed:', e?.message || e);
        }
      }

      if (!finalCatalog) {
        finalCatalog = normalizeProduct({
          product_name: 'Handcrafted Product',
          description_hi: 'एक सुंदर हस्तनिर्मित उत्पाद',
          description_en: 'Beautiful handcrafted product made with traditional techniques by skilled Indian artisans.',
          category: 'textiles',
          materials: ['Traditional materials'],
          seo_keywords: ['handmade', 'artisan', 'indian', 'craft'],
          craft: 'Handmade',
          origin: 'India',
        });
      }

      const stepDelay = 600;
      stepIndex = 1;

      const interval = setInterval(() => {
        if (stepIndex < STEPS.length) {
          setCompletedSteps((prev) => [...prev, stepIndex]);
          setCurrentOverlay(stepIndex);
          Animated.timing(progress, {
            toValue: (stepIndex + 1) / STEPS.length,
            duration: 400,
            useNativeDriver: false,
          }).start();
          stepIndex++;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            navigation.replace('ProductResult', {
              imageUri,
              catalogResult: finalCatalog,
              enhanced: true,
            });
          }, 500);
        }
      }, stepDelay);
    };

    processSteps();
  }, []);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const scanTranslate = scanLine.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 220],
  });

  const stepCount = completedSteps.length;
  const brightnessValue = 1 + stepCount * 0.03;
  const saturationValue = 1 + stepCount * 0.08;
  const overlayOpacity = STEP_OVERLAYS[Math.min(currentOverlay, STEP_OVERLAYS.length - 1)];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('Vishwas is preparing your product')}</Text>
        <Text style={styles.subtitle}>{t('Our AI is working its magic')}</Text>
      </View>

      {imageUri && (
        <View style={styles.imageSection}>
          <View style={styles.imageWrapper}>
            <Image source={{ uri: imageUri }} style={styles.processingImage} resizeMode="cover" />

            <View style={[styles.colorOverlay, { backgroundColor: overlayOpacity.bg }]} />

            {stepCount >= 1 && (
              <View style={styles.enhancementBar}>
                <Text style={styles.enhancementText}>✦ Enhanced</Text>
              </View>
            )}
            {stepCount >= 2 && (
              <View style={[styles.enhancementBar, styles.enhancementBar2]}>
                <Text style={styles.enhancementText}>🎨 Colors boosted</Text>
              </View>
            )}
            {stepCount >= 3 && (
              <View style={[styles.enhancementBar, styles.enhancementBar3]}>
                <Text style={styles.enhancementText}>📝 Described</Text>
              </View>
            )}

            <Animated.View
              style={[styles.scanLine, { transform: [{ translateY: scanTranslate }] }]}
            />

            <Animated.View style={[styles.scanGlow, { opacity: pulseAnim }]} />

            {stepCount >= 4 && (
              <View style={styles.doneBadge}>
                <Text style={styles.doneBadgeText}>✓ Ready</Text>
              </View>
            )}
          </View>
        </View>
      )}

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <Text style={styles.progressText}>
          {completedSteps.length}/{STEPS.length} {t('steps completed')}
        </Text>
      </View>

      <View style={styles.stepsContainer}>
        {STEPS.map((step, index) => {
          const isCompleted = completedSteps.includes(index);
          const isCurrent = completedSteps.length === index;
          return (
            <View
              key={index}
              style={[
                styles.stepRow,
                isCompleted && styles.stepCompleted,
                isCurrent && styles.stepCurrent,
              ]}
            >
              <View
                style={[
                  styles.checkCircle,
                  isCompleted && styles.checkCircleCompleted,
                  isCurrent && styles.checkCircleCurrent,
                ]}
              >
                <Text style={[styles.checkMark, isCompleted && styles.checkMarkCompleted]}>
                  {isCompleted ? '✓' : isCurrent ? '●' : ''}
                </Text>
              </View>
              <Text
                style={[
                  styles.stepText,
                  isCompleted && styles.stepTextCompleted,
                  isCurrent && styles.stepTextCurrent,
                ]}
              >
                {step}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>{t('This usually takes a few seconds...')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    paddingBottom: SPACING.lg,
    alignItems: 'center',
  },
  title: { fontSize: FONTS.xl, fontWeight: 'bold', color: COLORS.textWhite, marginBottom: SPACING.xs, textAlign: 'center' },
  subtitle: { fontSize: FONTS.md, color: COLORS.textWhite, opacity: 0.85 },

  imageSection: { padding: SPACING.base, paddingBottom: 0 },
  imageWrapper: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    height: 220,
    backgroundColor: COLORS.surfaceAlt,
    ...SHADOWS.md,
  },
  processingImage: { width: '100%', height: '100%' },
  colorOverlay: {
    ...StyleSheet.absoluteFill,
    borderRadius: RADIUS.xl,
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: COLORS.primary,
    opacity: 0.7,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 5,
  },
  scanGlow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 60,
    backgroundColor: 'rgba(26,107,79,0.15)',
  },
  enhancementBar: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    backgroundColor: 'rgba(26,107,79,0.85)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  enhancementBar2: { backgroundColor: 'rgba(224,122,95,0.85)' },
  enhancementBar3: { backgroundColor: 'rgba(200,155,60,0.85)' },
  enhancementText: { color: '#fff', fontSize: FONTS.xs, fontWeight: '600' },
  doneBadge: {
    position: 'absolute',
    bottom: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  doneBadgeText: { color: '#fff', fontSize: FONTS.xs, fontWeight: '700' },

  progressContainer: { padding: SPACING.base, paddingTop: SPACING.md },
  progressBar: { height: 6, backgroundColor: COLORS.border, borderRadius: RADIUS.full, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.accent, borderRadius: RADIUS.full },
  progressText: { fontSize: FONTS.sm, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.xs },

  stepsContainer: { flex: 1, padding: SPACING.base, gap: SPACING.sm },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    opacity: 0.5,
    ...SHADOWS.sm,
  },
  stepCompleted: { opacity: 1, borderLeftWidth: 3, borderLeftColor: COLORS.success },
  stepCurrent: { opacity: 1, borderLeftWidth: 3, borderLeftColor: COLORS.accent },
  checkCircle: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: COLORS.border,
    justifyContent: 'center', alignItems: 'center',
    marginRight: SPACING.md,
  },
  checkCircleCompleted: { backgroundColor: COLORS.success },
  checkCircleCurrent: { backgroundColor: COLORS.accent },
  checkMark: { fontSize: FONTS.sm, color: 'transparent', fontWeight: 'bold' },
  checkMarkCompleted: { color: COLORS.textWhite },
  stepText: { fontSize: FONTS.md, color: COLORS.textSecondary, flex: 1 },
  stepTextCompleted: { color: COLORS.text, fontWeight: '500' },
  stepTextCurrent: { color: COLORS.accent, fontWeight: '600' },

  footer: { padding: SPACING.base, paddingBottom: SPACING.xl },
  footerText: { fontSize: FONTS.sm, color: COLORS.textLight, textAlign: 'center', fontStyle: 'italic' },
});
