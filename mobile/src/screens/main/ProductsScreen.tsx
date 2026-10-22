import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../theme';
import { productAPI } from '../../services/api';
import { useUser } from '../../context/UserContext';
import { useLanguage } from '../../context/LanguageContext';

type ProductStatus = 'published' | 'draft' | 'out_of_stock';

interface Product {
  id: string;
  name: string;
  price: number;
  status: ProductStatus;
  category: string;
}

const MOCK_PRODUCTS: Product[] = [
  { id: '1', name: 'Ikat Saree', price: 1900, status: 'published', category: 'textiles' },
  { id: '2', name: 'Cotton Dupatta', price: 850, status: 'draft', category: 'textiles' },
  { id: '3', name: 'Handwoven Shawl', price: 2400, status: 'published', category: 'textiles' },
  { id: '4', name: 'Terracotta Vase', price: 650, status: 'published', category: 'pottery' },
];

const CATEGORY_ICONS: Record<string, string> = {
  textiles: '🧵',
  pottery: '🏺',
  jewelry: '💍',
  woodwork: '🪵',
  default: '📦',
};

export default function ProductsScreen() {
  const { user } = useUser();
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const FILTERS: { key: string; label: string }[] = [
    { key: 'all', label: t('All') },
    { key: 'published', label: t('Published') },
    { key: 'draft', label: t('Draft') },
    { key: 'out_of_stock', label: t('Out of Stock') },
  ];

  const STATUS_CONFIG: Record<string, { bg: string; text: string; label: string }> = {
    published: { bg: COLORS.successLight, text: COLORS.success, label: t('Published') },
    draft: { bg: COLORS.warningLight, text: COLORS.warning, label: t('Draft') },
    out_of_stock: { bg: COLORS.errorLight, text: COLORS.error, label: t('Out of Stock') },
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const result = await productAPI.list();
      const apiProducts = (result.data.products || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        price: p.suggested_price || 0,
        status: (p.status || 'published') as ProductStatus,
        category: p.category || 'default',
      }));
      const userProducts = (user.products || []).map((p: any, i: number) => ({
        id: `user-${i}`,
        name: p.name || 'New Product',
        price: p.price || 0,
        status: 'draft' as ProductStatus,
        category: p.category || 'textiles',
      }));
      const allProducts = [...userProducts, ...apiProducts];
      setProducts(allProducts.length > 0 ? allProducts : MOCK_PRODUCTS);
    } catch {
      const userProducts = (user.products || []).map((p: any, i: number) => ({
        id: `user-${i}`,
        name: p.name || 'New Product',
        price: p.price || 0,
        status: 'draft' as ProductStatus,
        category: p.category || 'textiles',
      }));
      setProducts(userProducts.length > 0 ? userProducts : MOCK_PRODUCTS);
    }
    setLoading(false);
  };

  const filteredProducts = activeFilter === 'all'
    ? products
    : products.filter((p) => p.status === activeFilter);

  const renderProduct = ({ item }: { item: Product }) => {
    const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.draft;
    const icon = CATEGORY_ICONS[item.category] || CATEGORY_ICONS.default;
    return (
      <View style={styles.productCard}>
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imageIcon}>{icon}</Text>
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.productPrice}>₹{item.price.toLocaleString()}</Text>
          <View style={[styles.badge, { backgroundColor: status.bg }]}>
            <Text style={[styles.badgeText, { color: status.text }]}>{status.label}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('My Products')}</Text>
        <Text style={styles.count}>{products.length} {t('items')}</Text>
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter.key;
          return (
            <TouchableOpacity
              key={filter.key}
              style={[styles.filterTab, isActive && styles.filterTabActive]}
              onPress={() => setActiveFilter(filter.key)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <Text style={styles.loadingText}>{t('Loading products...')}</Text>
      ) : filteredProducts.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📦</Text>
          <Text style={styles.emptyTitle}>{t('No products found')}</Text>
          <Text style={styles.emptyDesc}>{t('Try a different filter or add your first product.')}</Text>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={renderProduct}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { flexGrow: 1 }]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.sm,
  },
  title: { fontSize: FONTS.xxl, fontWeight: '700', color: COLORS.text },
  count: { fontSize: FONTS.sm, color: COLORS.textSecondary },

  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.md,
  },
  filterTab: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.sm,
    marginRight: SPACING.sm,
    backgroundColor: COLORS.surface,
  },
  filterTabActive: { backgroundColor: COLORS.primary },
  filterText: { fontSize: FONTS.sm, color: COLORS.textSecondary, fontWeight: '500' },
  filterTextActive: { color: COLORS.textWhite },

  loadingText: { textAlign: 'center', color: COLORS.textSecondary, marginTop: SPACING.xxl },

  list: { paddingHorizontal: SPACING.base, paddingBottom: 100 },

  productCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  imagePlaceholder: {
    width: 90,
    height: 90,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageIcon: { fontSize: 32 },
  productInfo: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'center',
  },
  productName: { fontSize: FONTS.md, fontWeight: '600', color: COLORS.text },
  productPrice: {
    fontSize: FONTS.lg,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
    marginTop: SPACING.sm,
  },
  badgeText: { fontSize: FONTS.xs, fontWeight: '600' },

  emptyState: { alignItems: 'center', marginTop: SPACING.xxxl },
  emptyIcon: { fontSize: 56 },
  emptyTitle: { fontSize: FONTS.lg, fontWeight: '600', color: COLORS.text, marginTop: SPACING.md },
  emptyDesc: { fontSize: FONTS.sm, color: COLORS.textSecondary, marginTop: SPACING.xs },
});
