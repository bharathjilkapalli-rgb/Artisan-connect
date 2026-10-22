import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../theme';
import { useLanguage } from '../../context/LanguageContext';
import { useUser } from '../../context/UserContext';
import { statsAPI, productAPI, ondcAPI } from '../../services/api';

export default function InsightsScreen() {
  const { t } = useLanguage();
  const { user } = useUser();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({ total_orders: 0, total_revenue: 0, total_products: 0 });
  const [topProduct, setTopProduct] = useState<string>('');
  const [insights, setInsights] = useState<any[]>([]);

  const loadData = async () => {
    try {
      const userId = user.id || user.mobile || '';
      if (!userId) return;

      const [statsRes, ordersRes, productsRes] = await Promise.allSettled([
        statsAPI.getStats(userId),
        ondcAPI.listOrders(userId),
        productAPI.list(userId),
      ]);

      if (statsRes.status === 'fulfilled' && statsRes.value.data.success) {
        setStats(statsRes.value.data);
      }

      const orders = ordersRes.status === 'fulfilled' ? (ordersRes.value.data.orders || []) : [];
      const products = productsRes.status === 'fulfilled' ? (productsRes.value.data.products || []) : [];

      if (products.length > 0) {
        setTopProduct(products[0].name);
      }

      const generatedInsights = [];
      if (orders.length > 5) {
        generatedInsights.push({
          icon: '📈',
          title: t('Growing demand'),
          desc: t('You have received') + ` ${orders.length} ` + t('orders. Keep up the great work!'),
        });
      }
      if (products.length > 0) {
        generatedInsights.push({
          icon: '💡',
          title: t('Product variety'),
          desc: t('You have') + ` ${products.length} ` + t('products listed. Consider adding more varieties.'),
        });
      }
      if (stats.total_revenue > 5000) {
        generatedInsights.push({
          icon: '💰',
          title: t('Strong revenue'),
          desc: t('Your total revenue is') + ` ₹${stats.total_revenue.toLocaleString()}. ` + t('Consider investing in more inventory.'),
        });
      }
      if (generatedInsights.length === 0) {
        generatedInsights.push(
          {
            icon: '💡',
            title: t('Start selling'),
            desc: t('Add your first product and start selling on ONDC to see insights here.'),
          },
          {
            icon: '🎯',
            title: t('Grow your catalog'),
            desc: t('Adding more products increases your visibility to buyers.'),
          }
        );
      }
      setInsights(generatedInsights);
    } catch (e) {
      console.log('Failed to load insights');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.title}>{t('Business Insights')}</Text>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>{t('Sales')}</Text>
          <Text style={styles.summaryValue}>₹{(stats.total_revenue || 0).toLocaleString()}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>{t('Orders')}</Text>
          <Text style={styles.summaryValue}>{stats.total_orders || 0}</Text>
          <Text style={styles.summarySub}>{t('total')}</Text>
        </View>
      </View>

      <View style={styles.topProductCard}>
        <Text style={styles.topProductLabel}>{t('Products Listed')}</Text>
        <Text style={styles.topProductName}>{topProduct || t('No products yet')}</Text>
        <Text style={styles.topProductStat}>
          {stats.total_products || 0} {t('products in your catalog')}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>{t('Vishwas Recommends')}</Text>
      {insights.map((item, index) => (
        <View key={index} style={styles.insightCard}>
          <Text style={styles.insightIcon}>{item.icon}</Text>
          <View style={styles.insightTextWrap}>
            <Text style={styles.insightTitle}>{item.title}</Text>
            <Text style={styles.insightDesc}>{item.desc}</Text>
          </View>
        </View>
      ))}

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  title: {
    fontSize: FONTS.xxl,
    fontWeight: '700',
    color: COLORS.text,
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
  },

  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.sm,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    margin: SPACING.sm,
    ...SHADOWS.sm,
  },
  summaryLabel: { fontSize: FONTS.sm, color: COLORS.textSecondary },
  summaryValue: {
    fontSize: FONTS.xxl,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },
  summarySub: { fontSize: FONTS.sm, color: COLORS.textSecondary, marginTop: SPACING.xs },

  topProductCard: {
    backgroundColor: COLORS.primary,
    marginHorizontal: SPACING.base,
    marginTop: SPACING.md,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    ...SHADOWS.md,
  },
  topProductLabel: { fontSize: FONTS.sm, color: COLORS.textWhite, opacity: 0.8 },
  topProductName: {
    fontSize: FONTS.xl,
    fontWeight: '700',
    color: COLORS.textWhite,
    marginTop: SPACING.xs,
  },
  topProductStat: {
    fontSize: FONTS.sm,
    color: COLORS.textWhite,
    opacity: 0.7,
    marginTop: SPACING.xs,
  },

  sectionTitle: {
    fontSize: FONTS.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginHorizontal: SPACING.base,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },

  insightCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.base,
    marginBottom: SPACING.md,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    ...SHADOWS.sm,
  },
  insightIcon: { fontSize: 24, marginRight: SPACING.md },
  insightTextWrap: { flex: 1 },
  insightTitle: { fontSize: FONTS.md, fontWeight: '600', color: COLORS.text },
  insightDesc: {
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    lineHeight: 18,
  },

  bottomSpacer: { height: 100 },
});
