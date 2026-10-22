import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Modal } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../theme';
import { useUser } from '../../context/UserContext';
import { useLanguage } from '../../context/LanguageContext';
import { productAPI, ondcAPI, statsAPI } from '../../services/api';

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

const statusColors: Record<string, string> = {
  processing: COLORS.warning,
  confirmed: COLORS.warning,
  shipped: COLORS.primary,
  delivered: COLORS.success,
};

export default function HomeScreen({ navigation }: any) {
  const { user, updateUser, logout } = useUser();
  const { t, language, setLanguage } = useLanguage();
  const firstName = user.name ? user.name.split(' ')[0] : t('Artisan');
  const [refreshing, setRefreshing] = useState(false);
  const [langModal, setLangModal] = useState(false);
  const [stats, setStats] = useState({ total_orders: 0, total_revenue: 0, total_products: 0 });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('Good morning');
    if (hour < 17) return t('Good afternoon');
    return t('Good evening');
  };

  const loadData = async () => {
    try {
      const userId = user.id || user.mobile || '';
      if (userId) {
        const [statsRes, ordersRes, productsRes] = await Promise.allSettled([
          statsAPI.getStats(userId),
          ondcAPI.listOrders(userId),
          productAPI.list(userId),
        ]);

        if (statsRes.status === 'fulfilled' && statsRes.value.data.success) {
          setStats(statsRes.value.data);
        }

        if (ordersRes.status === 'fulfilled') {
          setRecentOrders((ordersRes.value.data.orders || []).slice(0, 3));
        }

        if (productsRes.status === 'fulfilled') {
          const products = productsRes.value.data.products || [];
          updateUser({ products });
        }
      }
    } catch (e) {
      console.log('Failed to load home data');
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

  const dynamicSummary = [
    { label: t('Sales'), value: `₹${(stats.total_revenue || 0).toLocaleString()}`, color: COLORS.primary },
    { label: t('Orders'), value: `${stats.total_orders || 0}`, color: COLORS.accent },
    { label: t('Products'), value: `${stats.total_products || user.products?.length || 0}`, color: COLORS.success },
    { label: t('Views'), value: '0', color: COLORS.gold },
  ];

  return (
    <View style={styles.wrapper}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>{getGreeting()}, {firstName}</Text>
              <Text style={styles.greetingSub}>{t("Let's grow your business today.")}</Text>
            </View>
            <View style={styles.headerButtons}>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => {
                  logout();
                  navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
                }}
              >
                <Text style={styles.iconButtonText}>⏻</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => setLangModal(true)}
              >
                <Text style={styles.langIconText}>अ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryAction}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('AddProduct')}
        >
          <Text style={styles.primaryActionText}>{t('Add New Product')}</Text>
          <Text style={styles.primaryActionArrow}>+</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryAction}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('ONDC')}
        >
          <Text style={styles.secondaryActionTitle}>{t('ONDC Marketplace')}</Text>
          <Text style={styles.secondaryActionSub}>{t("Buy & sell across India's open network.")}</Text>
        </TouchableOpacity>

        <Text style={styles.sectionHeading}>{t('Overview')}</Text>
        <View style={styles.statsGrid}>
          {dynamicSummary.map((card, index) => (
            <View key={index} style={styles.statCard}>
              <Text style={[styles.statValue, { color: card.color }]}>{card.value}</Text>
              <Text style={styles.statLabel}>{card.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionHeading}>{t('Recent Orders')}</Text>
        {recentOrders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>{t('No orders yet')}</Text>
            <Text style={styles.emptySub}>{t('Orders will appear here once you start selling.')}</Text>
          </View>
        ) : (
          recentOrders.map((order: any) => {
            const orderStatus = order.status || 'confirmed';
            const color = statusColors[orderStatus] || COLORS.warning;
            return (
              <View key={order.order_id || order.id} style={styles.orderCard}>
                <View style={styles.orderLeft}>
                  <Text style={styles.orderProduct}>{order.product_name || 'Product'}</Text>
                  <Text style={styles.orderId}>{order.order_id || order.id}</Text>
                </View>
                <View style={styles.orderRight}>
                  <Text style={styles.orderAmount}>₹{(order.total || 0).toLocaleString()}</Text>
                  <Text style={[styles.orderStatus, { color }]}>{orderStatus}</Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('AddProduct')}
      >
        <Text style={styles.fabIcon}>+</Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  content: { paddingBottom: 100 },

  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xxl,
    paddingBottom: SPACING.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerButtons: {
    alignItems: 'center',
    gap: SPACING.sm,
  },
  greeting: {
    fontSize: FONTS.title,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  greetingSub: {
    fontSize: FONTS.base,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  iconButtonText: {
    fontSize: 18,
    color: COLORS.error,
  },
  langIconText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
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

  primaryAction: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    paddingVertical: 20,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  primaryActionText: {
    fontSize: FONTS.lg,
    fontWeight: '700',
    color: COLORS.textWhite,
  },
  primaryActionArrow: {
    fontSize: 24,
    color: COLORS.textWhite,
    opacity: 0.7,
  },

  secondaryAction: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  secondaryActionTitle: {
    fontSize: FONTS.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  secondaryActionSub: {
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  sectionHeading: {
    fontSize: FONTS.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xxl,
    marginBottom: SPACING.md,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  statCard: {
    width: '47%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.sm,
  },
  statValue: {
    fontSize: FONTS.xl,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },

  emptyCard: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xxl,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  emptyText: {
    fontSize: FONTS.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  emptySub: {
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },

  orderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    ...SHADOWS.sm,
  },
  orderLeft: { flex: 1 },
  orderProduct: {
    fontSize: FONTS.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  orderId: {
    fontSize: FONTS.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  orderRight: { alignItems: 'flex-end' },
  orderAmount: {
    fontSize: FONTS.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  orderStatus: {
    fontSize: FONTS.xs,
    fontWeight: '600',
    marginTop: 2,
  },

  fab: {
    position: 'absolute',
    bottom: SPACING.xl,
    right: SPACING.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
  fabIcon: {
    fontSize: 28,
    color: COLORS.textWhite,
    lineHeight: 30,
  },
});
