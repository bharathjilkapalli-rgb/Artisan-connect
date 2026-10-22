import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../theme';
import { useLanguage } from '../../context/LanguageContext';
import { useUser } from '../../context/UserContext';
import { ondcAPI } from '../../services/api';

interface Order {
  order_id: string;
  product_name: string;
  total: number;
  status: string;
  created_at: string;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string }> = {
  confirmed: { bg: COLORS.primaryLight + '18', text: COLORS.primary },
  processing: { bg: COLORS.warningLight, text: COLORS.warning },
  shipped: { bg: COLORS.goldLight, text: COLORS.gold },
  delivered: { bg: COLORS.successLight, text: COLORS.success },
};

export default function OrdersScreen() {
  const { t } = useLanguage();
  const { user } = useUser();
  const [activeFilter, setActiveFilter] = useState('all');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const FILTERS = [
    { key: 'all', label: t('All') },
    { key: 'confirmed', label: t('New') },
    { key: 'processing', label: t('Processing') },
    { key: 'shipped', label: t('Shipped') },
    { key: 'delivered', label: t('Delivered') },
  ];

  const loadOrders = async () => {
    try {
      const userId = user.id || user.mobile || '';
      const res = await ondcAPI.listOrders(userId || undefined);
      setOrders(res.data.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const filteredOrders = activeFilter === 'all'
    ? orders
    : orders.filter((o) => o.status === activeFilter);

  const renderOrder = ({ item }: { item: Order }) => {
    const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.confirmed;
    return (
      <View style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <Text style={styles.orderId}>{item.order_id}</Text>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.text }]}>
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>
        <Text style={styles.orderProduct}>{item.product_name}</Text>
        <View style={styles.orderFooter}>
          <Text style={styles.orderAmount}>₹{(item.total || 0).toLocaleString()}</Text>
          <Text style={styles.orderDate}>{item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('Orders')}</Text>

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
        <Text style={styles.loadingText}>{t('Loading orders...')}</Text>
      ) : (
        <FlatList
          data={filteredOrders}
          renderItem={renderOrder}
          keyExtractor={(item) => item.order_id}
          contentContainerStyle={[styles.list, { flexGrow: 1 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📋</Text>
              <Text style={styles.emptyTitle}>{t('No orders yet')}</Text>
              <Text style={styles.emptyDesc}>{t('Orders matching this filter will appear here.')}</Text>
            </View>
          }
        />
      )}
    </View>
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
    paddingBottom: SPACING.sm,
  },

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

  orderCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  orderId: { fontSize: FONTS.sm, fontWeight: '600', color: COLORS.textSecondary },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  statusText: { fontSize: FONTS.xs, fontWeight: '600' },
  orderProduct: { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.text },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  orderAmount: { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.primary },
  orderDate: { fontSize: FONTS.sm, color: COLORS.textSecondary },

  emptyState: { alignItems: 'center', marginTop: SPACING.xxxl },
  emptyIcon: { fontSize: 56 },
  emptyTitle: { fontSize: FONTS.lg, fontWeight: '600', color: COLORS.text, marginTop: SPACING.md },
  emptyDesc: { fontSize: FONTS.sm, color: COLORS.textSecondary, marginTop: SPACING.xs },
});
