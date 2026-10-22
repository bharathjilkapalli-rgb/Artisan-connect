import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../theme';
import { pricingAPI } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

const CATEGORY_DEFAULTS: Record<string, { cost: number; min: number; max: number; rec: number }> = {
  textiles: { cost: 800, min: 1500, max: 4000, rec: 2500 },
  pottery: { cost: 400, min: 600, max: 2000, rec: 1200 },
  woodwork: { cost: 600, min: 800, max: 3500, rec: 2000 },
  metalwork: { cost: 1000, min: 1200, max: 5000, rec: 3000 },
  paintings: { cost: 500, min: 800, max: 6000, rec: 3500 },
  leather: { cost: 500, min: 600, max: 2500, rec: 1500 },
  basketry: { cost: 300, min: 400, max: 1500, rec: 800 },
  embroidery: { cost: 700, min: 1000, max: 4500, rec: 2800 },
};

export default function SmartPricingScreen({ route, navigation }: any) {
  const { imageUri, product } = route.params || {};
  const { t } = useLanguage();
  const cat = (product?.category || 'textiles').toLowerCase();
  const defaults = CATEGORY_DEFAULTS[cat] || CATEGORY_DEFAULTS.textiles;
  const MOCK_PRICING = {
    production_cost: defaults.cost,
    selling_range_min: defaults.min,
    selling_range_max: defaults.max,
    recommended_price: defaults.rec,
    factors: [
      t('Production cost'),
      t('Material cost'),
      t('Market data'),
      t('Product characteristics'),
      t('Expected margin'),
    ],
  };
  const [pricing, setPricing] = useState(MOCK_PRICING);
  const [loading, setLoading] = useState(false);
  const [customPrice, setCustomPrice] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [selectedPrice, setSelectedPrice] = useState(MOCK_PRICING.recommended_price);
  const [customError, setCustomError] = useState('');

  const FACTORS_WITH_ICONS = [
    { icon: '🔧', label: t('Production cost'), value: `₹${pricing.production_cost?.toLocaleString() || '1,200'}` },
    { icon: '🧵', label: t('Material cost'), value: `₹${Math.round((pricing.production_cost || 1200) * 0.3).toLocaleString()}` },
    { icon: '📊', label: t('Market demand'), value: t('High') },
    { icon: '✨', label: t('Craft quality'), value: t('Premium') },
    { icon: '📈', label: t('Profit margin'), value: '35%' },
  ];

  useEffect(() => {
    fetchPricing();
  }, []);

  const fetchPricing = async () => {
    setLoading(true);
    try {
      const response = await pricingAPI.suggest({
        product_name: product?.name || 'Handcrafted Product',
        description: product?.description || product?.description_en || '',
        category: product?.category || 'textiles',
        material: product?.material || (product?.materials && product.materials[0]) || '',
        materials: product?.materials || [],
        cost: product?.cost || undefined,
      });
      setPricing(response.data);
      setSelectedPrice(response.data.recommended_price);
    } catch (error) {
      console.log('Using mock pricing data');
    } finally {
      setLoading(false);
    }
  };

  const handleUsePrice = (price: number) => {
    navigation.navigate('ReviewPublish', {
      imageUri,
      product,
      price,
    });
  };

  const handleSetCustomPrice = () => {
    setCustomError('');
    if (!customPrice.trim()) {
      setCustomError(t('Please enter a price.'));
      return;
    }
    const price = parseInt(customPrice, 10);
    if (isNaN(price) || price < 100) {
      setCustomError(t('Please enter a valid price (minimum ₹100).'));
      return;
    }
    handleUsePrice(price);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← {t('Back')}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{t('Smart Price Assistant')}</Text>
        <Text style={styles.subtitle}>{t('AI-optimized pricing for your product')}</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>{t('Calculating optimal price...')}</Text>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            style={styles.scrollContent}
            contentContainerStyle={[styles.scrollContainer, { flexGrow: 1 }]}
            keyboardShouldPersistTaps="handled"
          >
          <View style={styles.pricingCard}>
            <View style={styles.costRow}>
              <Text style={styles.costLabel}>{t('Estimated Production Cost')}</Text>
              <Text style={styles.costValue}>₹{pricing.production_cost.toLocaleString()}</Text>
            </View>

            <View style={styles.rangeRow}>
              <Text style={styles.rangeLabel}>{t('Suggested Selling Range')}</Text>
              <Text style={styles.rangeValue}>
                ₹{pricing.selling_range_min.toLocaleString()} - ₹{pricing.selling_range_max.toLocaleString()}
              </Text>
            </View>

            <View style={styles.recommendedSection}>
              <Text style={styles.recommendedLabel}>{t('Recommended Price')}</Text>
              <Text style={styles.recommendedValue}>₹{pricing.recommended_price.toLocaleString()}</Text>
              <Text style={styles.recommendedSubtext}>{t('Optimized for maximum sales')}</Text>
            </View>
          </View>

          <View style={styles.factorsSection}>
            <Text style={styles.factorsTitle}>{t('Pricing Factors')}</Text>
            {FACTORS_WITH_ICONS.map((factor, index) => (
              <View key={index} style={styles.factorRow}>
                <Text style={styles.factorIcon}>{factor.icon}</Text>
                <Text style={styles.factorLabel}>{factor.label}</Text>
                <Text style={styles.factorValue}>{factor.value}</Text>
                <Text style={styles.factorCheck}>✓</Text>
              </View>
            ))}
          </View>

          {showCustomInput && (
            <View style={styles.customSection}>
              <Text style={styles.customLabel}>{t('Set Custom Price')}</Text>
              <View style={styles.customInputRow}>
                <Text style={styles.currencySymbol}>₹</Text>
                <TextInput
                  style={styles.customInput}
                  placeholder={t('Enter price')}
                  placeholderTextColor={COLORS.textSecondary}
                  keyboardType="numeric"
                  value={customPrice}
                  onChangeText={(text) => {
                    setCustomError('');
                    setCustomPrice(text.replace(/[^0-9]/g, ''));
                  }}
                  autoFocus
                />
              </View>
              {customError ? (
                <Text style={styles.customError}>{customError}</Text>
              ) : null}
              <TouchableOpacity
                style={styles.confirmCustomButton}
                onPress={handleSetCustomPrice}
              >
                <Text style={styles.confirmCustomText}>Use ₹{customPrice || '0'}</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
        </KeyboardAvoidingView>
      )}

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.customPriceButton}
          onPress={() => setShowCustomInput(!showCustomInput)}
        >
          <Text style={styles.customPriceText}>{t('Set Custom Price')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.usePriceButton}
          onPress={() => handleUsePrice(selectedPrice)}
        >
          <Text style={styles.usePriceText}>Use ₹{selectedPrice.toLocaleString()}</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING.md,
    fontSize: FONTS.md,
    color: COLORS.textSecondary,
  },
  scrollContent: {
    flex: 1,
  },
  scrollContainer: {
    padding: SPACING.base,
    paddingBottom: 20,
  },
  pricingCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.base,
    ...SHADOWS.md,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  costLabel: {
    fontSize: FONTS.md,
    color: COLORS.textSecondary,
  },
  costValue: {
    fontSize: FONTS.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  rangeLabel: {
    fontSize: FONTS.md,
    color: COLORS.textSecondary,
  },
  rangeValue: {
    fontSize: FONTS.lg,
    fontWeight: '600',
    color: COLORS.primary,
  },
  recommendedSection: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    marginTop: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
  },
  recommendedLabel: {
    fontSize: FONTS.sm,
    color: COLORS.textWhite,
    opacity: 0.9,
    marginBottom: SPACING.xs,
  },
  recommendedValue: {
    fontSize: 42,
    fontWeight: 'bold',
    color: COLORS.textWhite,
  },
  recommendedSubtext: {
    fontSize: FONTS.sm,
    color: COLORS.textWhite,
    opacity: 0.8,
    marginTop: SPACING.xs,
  },
  factorsSection: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.base,
    ...SHADOWS.sm,
  },
  factorsTitle: {
    fontSize: FONTS.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  factorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  factorIcon: {
    fontSize: 20,
    marginRight: SPACING.md,
  },
  factorLabel: {
    flex: 1,
    fontSize: FONTS.md,
    color: COLORS.text,
  },
  factorValue: {
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
    marginRight: SPACING.md,
  },
  factorCheck: {
    fontSize: FONTS.md,
    color: COLORS.success,
    fontWeight: 'bold',
  },
  customSection: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.base,
    ...SHADOWS.sm,
  },
  customLabel: {
    fontSize: FONTS.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  customInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  currencySymbol: {
    fontSize: FONTS.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
    paddingLeft: SPACING.md,
  },
  customInput: {
    flex: 1,
    padding: SPACING.md,
    fontSize: FONTS.xl,
    color: COLORS.text,
    borderWidth: 0,
  },
  customError: {
    color: COLORS.error || '#EF4444',
    fontSize: FONTS.sm,
    marginBottom: SPACING.sm,
    fontWeight: '500',
  },
  confirmCustomButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  confirmCustomText: {
    color: COLORS.textWhite,
    fontSize: FONTS.md,
    fontWeight: 'bold',
  },
  bottomBar: {
    flexDirection: 'row',
    padding: SPACING.base,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.md,
  },
  customPriceButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
  },
  customPriceText: {
    color: COLORS.primary,
    fontSize: FONTS.md,
    fontWeight: '500',
  },
  usePriceButton: {
    flex: 2,
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  usePriceText: {
    color: COLORS.textWhite,
    fontSize: FONTS.md,
    fontWeight: 'bold',
  },
});
