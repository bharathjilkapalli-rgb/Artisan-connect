import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Animated,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../theme';
import { useLanguage } from '../../context/LanguageContext';
import { useUser } from '../../context/UserContext';
import { ondcAPI, productAPI } from '../../services/api';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const LEAF_GREEN = '#4CAF50';

function PopBubbles({ visible }: { visible: boolean }) {
  const bubbles = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    x: Math.random() * SCREEN_WIDTH,
    size: 8 + Math.random() * 20,
    delay: Math.random() * 600,
    duration: 800 + Math.random() * 600,
  }));

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {bubbles.map((b) => {
        const anim = useRef(new Animated.Value(0)).current;
        useEffect(() => {
          if (visible) {
            setTimeout(() => {
              Animated.parallel([
                Animated.timing(anim, {
                  toValue: 1,
                  duration: b.duration,
                  useNativeDriver: true,
                }),
              ]).start();
            }, b.delay);
          }
        }, [visible]);

        const translateY = anim.interpolate({
          inputRange: [0, 1],
          outputRange: [SCREEN_HEIGHT + 50, -50],
        });
        const scale = anim.interpolate({
          inputRange: [0, 0.3, 0.7, 1],
          outputRange: [0, 1.2, 1, 0.3],
        });
        const opacity = anim.interpolate({
          inputRange: [0, 0.2, 0.8, 1],
          outputRange: [0, 1, 1, 0],
        });

        return (
          <Animated.View
            key={b.id}
            style={{
              position: 'absolute',
              left: b.x,
              width: b.size,
              height: b.size,
              borderRadius: b.size / 2,
              backgroundColor: '#FFFFFF',
              transform: [{ translateY }, { scale }],
              opacity,
            }}
          />
        );
      })}
    </View>
  );
}

export default function ProductResultScreen({ route, navigation }: any) {
  const { imageUri, processedImageUri, catalogResult } = route.params || {};
  const displayImage = processedImageUri || imageUri;
  const { t } = useLanguage();
  const { user } = useUser();

  const [listing, setListing] = useState(false);
  const [listed, setListed] = useState(false);

  const greenFill = useRef(new Animated.Value(0)).current;
  const tickScale = useRef(new Animated.Value(0)).current;
  const tickOpacity = useRef(new Animated.Value(0)).current;
  const circleScale = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const [showPops, setShowPops] = useState(false);

  const raw = catalogResult || {};
  const product = {
    name: raw.name || raw.product_name || 'Handcrafted Product',
    description: raw.description || raw.description_en || 'Beautiful handcrafted product',
    description_hi: raw.description_hi || '',
    category: raw.category || 'textiles',
    material: raw.material || (raw.materials ? raw.materials.join(', ') : 'Traditional materials'),
    materials: raw.materials || [],
    craft: raw.craft || 'Handmade',
    origin: raw.origin || 'India',
    suggested_price: raw.suggested_price || '1,900',
    seo_keywords: raw.seo_keywords || [],
    estimated_size: raw.estimated_size || '',
    occasion: raw.occasion || '',
    color_palette: raw.color_palette || [],
    care_instructions: raw.care_instructions || '',
    unique_selling_points: raw.unique_selling_points || [],
    weight_estimate: raw.weight_estimate || '',
  };

  const parsePrice = (p: string | number) => {
    if (typeof p === 'number') return p;
    return parseInt(String(p).replace(/[^0-9]/g, ''), 10) || 1900;
  };

  const handleListOnONDC = async () => {
    if (listing || listed) return;
    setListing(true);

    try {
      const price = parsePrice(product.suggested_price);

      await productAPI.create({
        user_id: user.id || user.mobile || '',
        name: product.name,
        description: product.description,
        description_hi: product.description_hi,
        category: product.category,
        materials: product.materials,
        suggested_price: price,
        price_range_min: Math.round(price * 0.7),
        price_range_max: Math.round(price * 1.3),
        seo_keywords: product.seo_keywords,
      }).catch(() => {});

      await ondcAPI.listSellerProduct({
        name: product.name,
        category: product.category,
        price: price,
        mrp: price + 300,
        description: product.description,
        seller: user.name || 'Artisan',
        location: user.location || 'India',
        image: imageUri || '',
        user_id: user.id || user.mobile || 'user_' + Date.now(),
      }).catch(() => {});
    } catch (e) {}

    setListing(false);
    setListed(true);

    Animated.sequence([
      Animated.timing(greenFill, {
        toValue: 1,
        duration: 400,
        useNativeDriver: false,
      }),
      Animated.delay(100),
      Animated.spring(circleScale, {
        toValue: 1,
        friction: 4,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.spring(tickScale, {
        toValue: 1,
        friction: 3,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(tickOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.delay(200),
      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowPops(true);
      setTimeout(() => {
        navigation.replace('ONDC');
      }, 2200);
    });
  };

  const bgColor = greenFill.interpolate({
    inputRange: [0, 1],
    outputRange: ['transparent', LEAF_GREEN],
  });

  return (
    <View style={styles.container}>
      {listed && (
        <>
          <Animated.View
            style={[StyleSheet.absoluteFill, { backgroundColor: bgColor }]}
          />
          <PopBubbles visible={showPops} />
          <View style={styles.successOverlay}>
            <Animated.View
              style={[
                styles.tickCircle,
                {
                  transform: [{ scale: circleScale }],
                  backgroundColor: '#FFFFFF',
                },
              ]}
            >
              <Animated.Text
                style={[
                  styles.tickText,
                  {
                    opacity: tickOpacity,
                    transform: [{ scale: tickScale }],
                    color: LEAF_GREEN,
                  },
                ]}
              >
                ✓
              </Animated.Text>
            </Animated.View>
            <Animated.Text style={[styles.listedTitle, { opacity: titleOpacity, color: '#FFFFFF' }]}>
              {t('Listed on ONDC!')}
            </Animated.Text>
            <Animated.Text style={[styles.listedSub, { opacity: titleOpacity, color: '#FFFFFFCC' }]}>
              {t('Redirecting to My Listings...')}
            </Animated.Text>
          </View>
        </>
      )}

      {!listed && (
        <>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Text style={styles.backText}>← {t('Back')}</Text>
            </TouchableOpacity>
            <Text style={styles.title}>{t('Your Product')}</Text>
            <Text style={styles.subtitle}>{t('AI has prepared this catalog for you')}</Text>
          </View>

          <ScrollView style={styles.scrollContent} contentContainerStyle={styles.scrollContainer}>
            <View style={styles.imageSection}>
              {displayImage ? (
                <Image source={{ uri: displayImage }} style={styles.productImage} resizeMode="contain" />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.placeholderText}>📷</Text>
                  <Text style={styles.placeholderLabel}>{t('Product Image')}</Text>
                </View>
              )}
            </View>

            <View style={styles.detailsCard}>
              <Text style={styles.productName}>{product.name}</Text>

              <View style={styles.tableContainer}>
                <View style={styles.tableRow}>
                  <View style={styles.tableCellLabel}>
                    <Text style={styles.tableLabelText}>Category</Text>
                  </View>
                  <View style={styles.tableCellDivider} />
                  <View style={styles.tableCellValue}>
                    <Text style={styles.tableValueText}>{product.category}</Text>
                  </View>
                </View>
                <View style={styles.tableSeparator} />

                <View style={styles.tableRow}>
                  <View style={styles.tableCellLabel}>
                    <Text style={styles.tableLabelText}>Materials</Text>
                  </View>
                  <View style={styles.tableCellDivider} />
                  <View style={styles.tableCellValue}>
                    <Text style={styles.tableValueText}>{product.material}</Text>
                  </View>
                </View>
                <View style={styles.tableSeparator} />

                <View style={styles.tableRow}>
                  <View style={styles.tableCellLabel}>
                    <Text style={styles.tableLabelText}>Craft Technique</Text>
                  </View>
                  <View style={styles.tableCellDivider} />
                  <View style={styles.tableCellValue}>
                    <Text style={styles.tableValueText}>{product.craft}</Text>
                  </View>
                </View>
                <View style={styles.tableSeparator} />

                <View style={styles.tableRow}>
                  <View style={styles.tableCellLabel}>
                    <Text style={styles.tableLabelText}>Origin</Text>
                  </View>
                  <View style={styles.tableCellDivider} />
                  <View style={styles.tableCellValue}>
                    <Text style={styles.tableValueText}>{product.origin}</Text>
                  </View>
                </View>

                {product.estimated_size && (
                  <>
                    <View style={styles.tableSeparator} />
                    <View style={styles.tableRow}>
                      <View style={styles.tableCellLabel}>
                        <Text style={styles.tableLabelText}>Size</Text>
                      </View>
                      <View style={styles.tableCellDivider} />
                      <View style={styles.tableCellValue}>
                        <Text style={styles.tableValueText}>{product.estimated_size}</Text>
                      </View>
                    </View>
                  </>
                )}

                {product.occasion && (
                  <>
                    <View style={styles.tableSeparator} />
                    <View style={styles.tableRow}>
                      <View style={styles.tableCellLabel}>
                        <Text style={styles.tableLabelText}>Occasion</Text>
                      </View>
                      <View style={styles.tableCellDivider} />
                      <View style={styles.tableCellValue}>
                        <Text style={styles.tableValueText}>{product.occasion}</Text>
                      </View>
                    </View>
                  </>
                )}

                {product.color_palette && (
                  <>
                    <View style={styles.tableSeparator} />
                    <View style={styles.tableRow}>
                      <View style={styles.tableCellLabel}>
                        <Text style={styles.tableLabelText}>Colors</Text>
                      </View>
                      <View style={styles.tableCellDivider} />
                      <View style={styles.tableCellValue}>
                        <Text style={styles.tableValueText}>{Array.isArray(product.color_palette) ? product.color_palette.join(', ') : product.color_palette}</Text>
                      </View>
                    </View>
                  </>
                )}

                {product.care_instructions && (
                  <>
                    <View style={styles.tableSeparator} />
                    <View style={styles.tableRow}>
                      <View style={styles.tableCellLabel}>
                        <Text style={styles.tableLabelText}>Care</Text>
                      </View>
                      <View style={styles.tableCellDivider} />
                      <View style={styles.tableCellValue}>
                        <Text style={styles.tableValueText}>{product.care_instructions}</Text>
                      </View>
                    </View>
                  </>
                )}
              </View>

              {product.unique_selling_points && Array.isArray(product.unique_selling_points) && (
                <View style={styles.uspSection}>
                  <Text style={styles.uspTitle}>What makes this special</Text>
                  {product.unique_selling_points.map((usp: string, i: number) => (
                    <View key={i} style={styles.uspRow}>
                      <Text style={styles.uspBullet}>✦</Text>
                      <Text style={styles.uspText}>{usp}</Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.descriptionSection}>
                <Text style={styles.sectionLabel}>Product Description</Text>
                <Text style={styles.description}>{product.description}</Text>
              </View>

              <View style={styles.priceSection}>
                <Text style={styles.priceLabel}>{t('Suggested Price')}</Text>
                <Text style={styles.priceValue}>₹{product.suggested_price}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.listOnONDCButton, listing && styles.listOnONDCButtonDisabled]}
              onPress={handleListOnONDC}
              disabled={listing}
            >
              {listing ? (
                <View style={styles.listingLoading}>
                  <ActivityIndicator color={COLORS.textWhite} size="small" />
                  <Text style={styles.listOnONDCButtonText}>{t('Listing on ONDC...')}</Text>
                </View>
              ) : (
                <View style={styles.listOnONDCContent}>
                  <Text style={styles.ondcIcon}>🏛️</Text>
                  <View style={styles.listOnONDCTextWrap}>
                    <Text style={styles.listOnONDCButtonText}>{t('List on ONDC')}</Text>
                    <Text style={styles.listOnONDCSub}>{t('Publish to Open Network for Digital Commerce')}</Text>
                  </View>
                  <Text style={styles.listOnONDCArrow}>→</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.smartPricingLink}
              onPress={() => navigation.navigate('SmartPricing', {
                imageUri: displayImage,
                product,
              })}
            >
              <Text style={styles.smartPricingLinkText}>{t('Set Custom Price Instead →')}</Text>
            </TouchableOpacity>

            <View style={{ height: 20 }} />
          </ScrollView>
        </>
      )}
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
  scrollContent: {
    flex: 1,
  },
  scrollContainer: {
    padding: SPACING.base,
    paddingBottom: 20,
  },
  imageSection: {
    marginBottom: SPACING.base,
  },
  productImage: {
    width: '100%',
    height: 250,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceAlt,
  },
  imagePlaceholder: {
    width: '100%',
    height: 250,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  placeholderLabel: {
    color: COLORS.textWhite,
    fontSize: FONTS.md,
    fontWeight: '500',
  },
  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.base,
    ...SHADOWS.md,
  },
  productName: {
    fontSize: FONTS.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },

  tableContainer: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  tableCellLabel: {
    width: '35%',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  tableLabelText: {
    fontSize: FONTS.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tableCellDivider: {
    width: 1,
    height: '70%',
    backgroundColor: COLORS.border,
  },
  tableCellValue: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  tableValueText: {
    fontSize: FONTS.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  tableSeparator: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  uspSection: {
    marginBottom: SPACING.lg,
  },
  uspTitle: {
    fontSize: FONTS.md,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  uspRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  uspBullet: {
    fontSize: FONTS.sm,
    color: COLORS.primary,
    marginTop: 2,
  },
  uspText: {
    flex: 1,
    fontSize: FONTS.sm,
    color: COLORS.text,
    lineHeight: 20,
  },

  descriptionSection: {
    marginBottom: SPACING.lg,
  },
  sectionLabel: {
    fontSize: FONTS.md,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: FONTS.md,
    color: COLORS.text,
    lineHeight: 24,
  },
  priceSection: {
    backgroundColor: COLORS.successLight,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginTop: SPACING.md,
  },
  priceLabel: {
    fontSize: FONTS.sm,
    color: COLORS.success,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  priceValue: {
    fontSize: FONTS.xxl,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  listOnONDCButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.md,
  },
  listOnONDCButtonDisabled: {
    opacity: 0.85,
  },
  listOnONDCContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ondcIcon: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  listOnONDCTextWrap: {
    flex: 1,
  },
  listOnONDCButtonText: {
    fontSize: FONTS.lg,
    fontWeight: 'bold',
    color: COLORS.textWhite,
  },
  listOnONDCSub: {
    fontSize: FONTS.sm,
    color: COLORS.textWhite,
    opacity: 0.8,
    marginTop: 2,
  },
  listOnONDCArrow: {
    fontSize: FONTS.xl,
    color: COLORS.textWhite,
    fontWeight: 'bold',
  },
  listingLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  smartPricingLink: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  smartPricingLinkText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sm,
    textDecorationLine: 'underline',
  },
  successOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  tickCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  tickText: {
    fontSize: 56,
    fontWeight: 'bold',
  },
  listedTitle: {
    fontSize: FONTS.xxl,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  listedSub: {
    fontSize: FONTS.md,
    textAlign: 'center',
  },
});
