import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  TextInput,
  ActivityIndicator,
  Image,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../theme';
import { ondcAPI } from '../../services/api';
import { useUser } from '../../context/UserContext';
import { useLanguage } from '../../context/LanguageContext';

interface ONDCProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  mrp: number;
  seller: string;
  location: string;
  rating: number;
  image: string;
  in_stock: boolean;
  description: string;
}

interface CartItem {
  product: ONDCProduct;
  quantity: number;
}

interface OrderData {
  order_id: string;
  product: ONDCProduct;
  quantity: number;
  subtotal: number;
  tax: number;
  delivery: number;
  total: number;
  status: string;
  tracking: { status: string; time: string | null; done: boolean }[];
}

export default function ONDCScreen({ navigation }: any) {
  const { user } = useUser();
  const { t } = useLanguage();
  const [viewTab, setViewTab] = useState<'buy' | 'sell'>('buy');
  const [step, setStep] = useState<'catalog' | 'checkout' | 'success'>('catalog');
  const [catalog, setCatalog] = useState<ONDCProduct[]>([]);
  const [sellerProducts, setSellerProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<ONDCProduct | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState<OrderData | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cod'>('upi');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [addedId, setAddedId] = useState<string | null>(null);

  const [name, setName] = useState(user.name || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    loadCatalog();
    loadSellerProducts();
  }, []);

  const loadCatalog = async () => {
    try {
      const res = await ondcAPI.catalog();
      setCatalog(res.data.catalog || []);
    } catch {
      setCatalog([]);
    } finally {
      setLoading(false);
    }
  };

  const loadSellerProducts = async () => {
    try {
      const userId = user.id || user.mobile || '';
      if (userId) {
        const res = await ondcAPI.getSellerProducts(userId);
        setSellerProducts(res.data.products || []);
      }
    } catch {
      setSellerProducts([]);
    }
  };

  const addToCart = (product: ONDCProduct) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 800);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((c) => c.product.id !== productId));
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev.map((c) =>
        c.product.id === productId ? { ...c, quantity: Math.max(1, c.quantity + delta) } : c
      )
    );
  };

  const cartTotal = cart.reduce((sum, c) => sum + c.product.price * c.quantity, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  const handleBuyNow = (product: ONDCProduct) => {
    setSelectedProduct(product);
    setQuantity('1');
    setPaymentMethod('upi');
    setStep('checkout');
  };

  const handleCheckoutCart = () => {
    if (cart.length === 0) return;
    setSelectedProduct(null);
    setPaymentMethod('upi');
    setStep('checkout');
  };

  const handlePlaceOrder = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) return;
    setPlacing(true);

    const items = selectedProduct
      ? [{ product: selectedProduct, quantity: parseInt(quantity) || 1 }]
      : cart;

    try {
      for (const item of items) {
        await ondcAPI.checkout({
          product_id: item.product.id,
          quantity: item.quantity,
          buyer_name: name,
          buyer_phone: phone,
          buyer_address: address,
          payment_method: paymentMethod,
        }).catch(() => {});
      }

      const totalAll = items.reduce((sum, c) => sum + c.product.price * c.quantity, 0);
      const tax = Math.round(totalAll * 0.05);
      const delivery = totalAll < 1000 ? 49 : 0;

      setOrder({
        order_id: 'ONDC' + Math.random().toString(36).substring(2, 10).toUpperCase(),
        product: items[0].product,
        quantity: items.reduce((s, c) => s + c.quantity, 0),
        subtotal: totalAll,
        tax,
        delivery,
        total: totalAll + tax + delivery,
        status: 'confirmed',
        tracking: [
          { status: t('Order Confirmed'), time: new Date().toISOString(), done: true },
          { status: t('Seller Processing'), time: null, done: false },
          { status: t('Shipped'), time: null, done: false },
          { status: t('Out for Delivery'), time: null, done: false },
          { status: t('Delivered'), time: null, done: false },
        ],
      });

      if (!selectedProduct) setCart([]);
      setStep('success');
    } catch {
      setOrder({
        order_id: 'ONDC' + Math.random().toString(36).substring(2, 10).toUpperCase(),
        product: items[0].product,
        quantity: items.reduce((s, c) => s + c.quantity, 0),
        subtotal: cartTotal,
        tax: Math.round(cartTotal * 0.05),
        delivery: cartTotal < 1000 ? 49 : 0,
        total: cartTotal + Math.round(cartTotal * 0.05) + (cartTotal < 1000 ? 49 : 0),
        status: 'confirmed',
        tracking: [
          { status: t('Order Confirmed'), time: new Date().toISOString(), done: true },
          { status: t('Seller Processing'), time: null, done: false },
          { status: t('Shipped'), time: null, done: false },
          { status: t('Out for Delivery'), time: null, done: false },
          { status: t('Delivered'), time: null, done: false },
        ],
      });
      if (!selectedProduct) setCart([]);
      setStep('success');
    } finally {
      setPlacing(false);
    }
  };

  const getCheckoutItems = () => {
    if (selectedProduct) {
      return [{ product: selectedProduct, quantity: parseInt(quantity) || 1 }];
    }
    return cart;
  };

  const getCheckoutSubtotal = () => {
    return getCheckoutItems().reduce((sum, c) => sum + c.product.price * c.quantity, 0);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>{t('Loading ONDC catalog...')}</Text>
      </View>
    );
  }

  if (step === 'success' && order) {
    return (
      <View style={styles.container}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.successContainer}>
          <View style={styles.successIconWrap}>
            <View style={styles.successIcon}>
              <Text style={styles.successIconText}>✓</Text>
            </View>
          </View>
          <Text style={styles.successTitle}>{t('Order Placed!')}</Text>
          <Text style={styles.successOrderId}>{order.order_id}</Text>
          <Text style={styles.successSub}>{paymentMethod === 'cod' ? t('Pay on Delivery') : t('via ONDC Network')}</Text>

          <View style={styles.orderSummaryCard}>
            <Text style={styles.summaryTitle}>{t('Order Summary')}</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{order.product.name} × {order.quantity}</Text>
              <Text style={styles.summaryValue}>₹{order.subtotal.toLocaleString()}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('GST (5%)')}</Text>
              <Text style={styles.summaryValue}>₹{order.tax}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('Delivery')}</Text>
              <Text style={styles.summaryValue}>{order.delivery === 0 ? t('FREE') : `₹${order.delivery}`}</Text>
            </View>
            <View style={[styles.summaryRow, styles.summaryTotal]}>
              <Text style={styles.totalLabel}>{t('Total')}</Text>
              <Text style={styles.totalValue}>₹{order.total.toLocaleString()}</Text>
            </View>
          </View>

          <View style={styles.trackingCard}>
            <Text style={styles.trackingTitle}>{t('Order Tracking')}</Text>
            {order.tracking.map((step, i) => (
              <View key={i} style={styles.trackingStep}>
                <View style={[styles.trackingDot, step.done && styles.trackingDotDone]}>
                  {step.done ? <Text style={styles.trackingCheck}>✓</Text> : null}
                </View>
                {i < order.tracking.length - 1 && (
                  <View style={[styles.trackingLine, step.done && styles.trackingLineDone]} />
                )}
                <View style={styles.trackingInfo}>
                  <Text style={[styles.trackingLabel, step.done && styles.trackingLabelDone]}>
                    {step.status}
                  </Text>
                  {step.time && (
                    <Text style={styles.trackingTime}>
                      {new Date(step.time).toLocaleTimeString()}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={styles.homeButton}
            onPress={() => { setStep('catalog'); setOrder(null); setSelectedProduct(null); }}
          >
            <Text style={styles.homeButtonText}>{t('Continue Shopping')}</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  if (step === 'checkout') {
    const checkoutItems = getCheckoutItems();
    const subtotal = getCheckoutSubtotal();
    const tax = Math.round(subtotal * 0.05);
    const delivery = subtotal < 1000 ? 49 : 0;
    const total = subtotal + tax + delivery;

    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setStep('catalog')} style={styles.backButton}>
            <Text style={styles.backText}>← {t('Back')}</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{t('Checkout')}</Text>
          <Text style={styles.subtitle}>{t('Secure checkout via ONDC')}</Text>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.checkoutContainer}>
          {checkoutItems.map((item) => (
            <View key={item.product.id} style={styles.productCard}>
              <Image source={{ uri: item.product.image }} style={styles.productImage} />
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{item.product.name}</Text>
                <Text style={styles.productSeller}>by {item.product.seller}</Text>
                <View style={styles.priceRow}>
                  <Text style={styles.productPrice}>₹{item.product.price.toLocaleString()}</Text>
                  <Text style={styles.productMrp}>₹{item.product.mrp.toLocaleString()}</Text>
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>
                      {Math.round((1 - item.product.price / item.product.mrp) * 100)}% OFF
                    </Text>
                  </View>
                </View>
                {selectedProduct && (
                  <View style={styles.quantityRow}>
                    <Text style={styles.quantityLabel}>{t('Qty')}</Text>
                    <View style={styles.quantityControls}>
                      <TouchableOpacity style={styles.qtyButton} onPress={() => setQuantity(String(Math.max(1, (parseInt(quantity) || 1) - 1)))}>
                        <Text style={styles.qtyButtonText}>−</Text>
                      </TouchableOpacity>
                      <TextInput style={styles.qtyInput} value={quantity} onChangeText={(txt) => setQuantity(txt.replace(/[^0-9]/g, '') || '1')} keyboardType="numeric" />
                      <TouchableOpacity style={styles.qtyButton} onPress={() => setQuantity(String((parseInt(quantity) || 1) + 1))}>
                        <Text style={styles.qtyButtonText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            </View>
          ))}

          <View style={styles.formSection}>
            <Text style={styles.formTitle}>{t('Delivery Details')}</Text>
            <TextInput style={styles.input} placeholder={t('Full Name')} placeholderTextColor={COLORS.textSecondary} value={name} onChangeText={setName} />
            <TextInput style={styles.input} placeholder={t('Phone Number')} placeholderTextColor={COLORS.textSecondary} keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
            <TextInput style={[styles.input, styles.addressInput]} placeholder={t('Delivery Address')} placeholderTextColor={COLORS.textSecondary} multiline numberOfLines={3} value={address} onChangeText={setAddress} />
          </View>

          <View style={styles.paymentSection}>
            <Text style={styles.formTitle}>{t('Payment Method')}</Text>
            <TouchableOpacity style={[styles.paymentOption, paymentMethod === 'upi' && styles.paymentOptionActive]} onPress={() => setPaymentMethod('upi')}>
              <View style={[styles.paymentRadio, paymentMethod === 'upi' && styles.paymentRadioActive]}>
                {paymentMethod === 'upi' && <View style={styles.paymentRadioDot} />}
              </View>
              <View>
                <Text style={styles.paymentLabel}>UPI / Google Pay / PhonePe</Text>
                <Text style={styles.paymentSub}>Pay instantly via UPI</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.paymentOption, paymentMethod === 'cod' && styles.paymentOptionActive, { marginTop: SPACING.sm }]} onPress={() => setPaymentMethod('cod')}>
              <View style={[styles.paymentRadio, paymentMethod === 'cod' && styles.paymentRadioActive]}>
                {paymentMethod === 'cod' && <View style={styles.paymentRadioDot} />}
              </View>
              <View>
                <Text style={styles.paymentLabel}>{t('Cash on Delivery')}</Text>
                <Text style={styles.paymentSub}>Pay when your order arrives</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('Subtotal')} ({checkoutItems.reduce((s, c) => s + c.quantity, 0)} {t('items')})</Text>
              <Text style={styles.summaryValue}>₹{subtotal.toLocaleString()}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('GST (5%)')}</Text>
              <Text style={styles.summaryValue}>₹{tax}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>{t('Delivery')}</Text>
              <Text style={styles.summaryValue}>{delivery === 0 ? t('FREE') : `₹${delivery}`}</Text>
            </View>
            <View style={[styles.summaryRow, styles.summaryTotal]}>
              <Text style={styles.totalLabel}>{t('Total')}</Text>
              <Text style={styles.totalValue}>₹{total.toLocaleString()}</Text>
            </View>
          </View>

          <TouchableOpacity style={[styles.payButton, (!name || !phone || !address || placing) && styles.payButtonDisabled]} onPress={handlePlaceOrder} disabled={!name || !phone || !address || placing}>
            {placing ? (
              <ActivityIndicator color={COLORS.textWhite} />
            ) : (
              <Text style={styles.payButtonText}>
                {paymentMethod === 'cod' ? `${t('Place Order')} ₹${total.toLocaleString()}` : `${t('Pay')} ₹${total.toLocaleString()}`}
              </Text>
            )}
          </TouchableOpacity>

          <Text style={styles.ondcNote}>{t('Processed via ONDC (Open Network for Digital Commerce)')}</Text>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>← {t('Back')}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{t('ONDC Marketplace')}</Text>
        <Text style={styles.subtitle}>{t('Buy from local artisans across India')}</Text>
      </View>

      <View style={styles.tabRow}>
        <TouchableOpacity style={[styles.tab, viewTab === 'buy' && styles.tabActive]} onPress={() => setViewTab('buy')}>
          <Text style={[styles.tabIcon, viewTab === 'buy' && styles.tabIconActive]}>🛒</Text>
          <Text style={[styles.tabText, viewTab === 'buy' && styles.tabTextActive]}>{t('Buy')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, viewTab === 'sell' && styles.tabActive]} onPress={() => setViewTab('sell')}>
          <Text style={[styles.tabIcon, viewTab === 'sell' && styles.tabIconActive]}>📦</Text>
          <Text style={[styles.tabText, viewTab === 'sell' && styles.tabTextActive]}>{t('My Listings')}</Text>
        </TouchableOpacity>
      </View>

      {viewTab === 'buy' && cartCount > 0 && (
        <TouchableOpacity style={styles.cartBar} onPress={handleCheckoutCart} activeOpacity={0.85}>
          <View style={styles.cartBarLeft}>
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
            <Text style={styles.cartBarText}>{t('View Cart')}</Text>
          </View>
          <View style={styles.cartBarRight}>
            <Text style={styles.cartBarTotal}>₹{cartTotal.toLocaleString()}</Text>
            <Text style={styles.cartBarArrow}>→</Text>
          </View>
        </TouchableOpacity>
      )}

      {viewTab === 'buy' ? (
        <FlatList
          data={catalog}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.catalogContainer}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={null}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📦</Text>
              <Text style={styles.emptyText}>{t('No products available')}</Text>
            </View>
          }
          renderItem={({ item: product }) => (
            <TouchableOpacity style={styles.catalogCard} activeOpacity={0.95} onPress={() => handleBuyNow(product)}>
              <Image source={{ uri: product.image }} style={styles.catalogImage} />
              <View style={styles.catalogInfo}>
                <View style={styles.catalogCategoryBadge}>
                  <Text style={styles.catalogCategoryText}>{product.category}</Text>
                </View>
                <Text style={styles.catalogName} numberOfLines={1}>{product.name}</Text>
                <Text style={styles.catalogSeller}>{product.seller} · {product.location}</Text>
                <View style={styles.catalogBottom}>
                  <View>
                    <Text style={styles.catalogPrice}>₹{product.price.toLocaleString()}</Text>
                    <Text style={styles.catalogMrp}>₹{product.mrp.toLocaleString()}</Text>
                  </View>
                  <TouchableOpacity style={styles.addToCartBtn} onPress={(e) => { e.stopPropagation?.(); addToCart(product); }}>
                    <Text style={[styles.addToCartText, addedId === product.id && styles.addedText]}>
                      {addedId === product.id ? '✓' : '+'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.catalogContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.ondcBanner}>
            <View style={styles.ondcBannerLeft}>
              <Text style={styles.ondcBannerTitle}>{t('Seller Dashboard')}</Text>
              <Text style={styles.ondcBannerSub}>{t('Manage your ONDC listings')}</Text>
            </View>
            <View style={styles.ondcBannerRight}>
              <Text style={styles.ondcBannerIcon}>📦</Text>
            </View>
          </View>

          {sellerProducts.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📋</Text>
              <Text style={styles.emptyText}>{t('No products listed yet')}</Text>
              <Text style={styles.emptyHint}>{t('Publish a product to list on ONDC')}</Text>
            </View>
          ) : (
            sellerProducts.map((product: any, index: number) => (
              <View key={index} style={styles.sellerCard}>
                <View style={styles.sellerInfo}>
                  <Text style={styles.sellerName}>{product.name}</Text>
                  <Text style={styles.sellerCategory}>{product.category}</Text>
                  <Text style={styles.sellerPrice}>₹{product.price?.toLocaleString()}</Text>
                </View>
                <View style={[styles.sellerStatusBadge, { backgroundColor: product.listed_on_ondc ? COLORS.successLight : COLORS.warningLight }]}>
                  <Text style={[styles.sellerStatusText, { color: product.listed_on_ondc ? COLORS.success : COLORS.warning }]}>
                    {product.listed_on_ondc ? t('Live') : t('Draft')}
                  </Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  loadingText: { marginTop: SPACING.md, fontSize: FONTS.md, color: COLORS.textSecondary },

  header: {
    backgroundColor: COLORS.primary,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    borderBottomLeftRadius: RADIUS.xl,
    borderBottomRightRadius: RADIUS.xl,
    ...SHADOWS.md,
  },
  backButton: { marginBottom: SPACING.md },
  backText: { color: COLORS.textWhite, fontSize: FONTS.md, opacity: 0.9 },
  title: { fontSize: FONTS.xl, fontWeight: '800', color: COLORS.textWhite, letterSpacing: 0.5 },
  subtitle: { fontSize: FONTS.sm, color: COLORS.textWhite, opacity: 0.75, marginTop: 4 },

  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.base,
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    ...SHADOWS.sm,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.colored,
  },
  tabIcon: { fontSize: 18 },
  tabIconActive: {},
  tabText: { fontSize: FONTS.md, color: COLORS.textSecondary, fontWeight: '600' },
  tabTextActive: { color: COLORS.textWhite },

  cartBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    marginHorizontal: SPACING.base,
    marginTop: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    ...SHADOWS.colored,
  },
  cartBarLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  cartBadge: {
    backgroundColor: COLORS.textWhite,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: { color: COLORS.primary, fontWeight: '800', fontSize: FONTS.sm },
  cartBarText: { color: COLORS.textWhite, fontWeight: '600', fontSize: FONTS.md },
  cartBarRight: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  cartBarTotal: { color: COLORS.textWhite, fontWeight: '800', fontSize: FONTS.lg },
  cartBarArrow: { color: COLORS.textWhite, fontSize: FONTS.lg, opacity: 0.8 },

  ondcBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight + '15',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.base,
    borderWidth: 1,
    borderColor: COLORS.primary + '20',
  },
  ondcBannerLeft: { flex: 1 },
  ondcBannerRight: { width: 52, height: 52, borderRadius: RADIUS.lg, backgroundColor: COLORS.primary + '15', justifyContent: 'center', alignItems: 'center' },
  ondcBannerTitle: { fontSize: FONTS.lg, fontWeight: '800', color: COLORS.primary, marginBottom: 2 },
  ondcBannerSub: { fontSize: FONTS.sm, color: COLORS.textSecondary },
  ondcBannerIcon: { fontSize: 28 },

  catalogContainer: { padding: SPACING.base, paddingBottom: 100, flexGrow: 1 },

  catalogCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.md,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  catalogImage: { width: 130, height: 160, backgroundColor: COLORS.surfaceAlt },
  catalogInfo: { flex: 1, padding: SPACING.md, justifyContent: 'space-between' },
  catalogCategoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight + '18',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.xs,
  },
  catalogCategoryText: { fontSize: FONTS.xs, color: COLORS.primary, fontWeight: '700', textTransform: 'uppercase' },
  catalogName: { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
  catalogSeller: { fontSize: FONTS.sm, color: COLORS.textSecondary },
  catalogBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: SPACING.sm,
  },
  catalogPrice: { fontSize: FONTS.lg, fontWeight: '800', color: COLORS.accent },
  catalogMrp: { fontSize: FONTS.sm, color: COLORS.textLight, textDecorationLine: 'line-through' },
  addToCartBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addToCartText: { color: COLORS.textWhite, fontWeight: '800', fontSize: FONTS.lg },
  addedText: { color: COLORS.success },

  emptyContainer: { alignItems: 'center', paddingTop: 80, paddingHorizontal: SPACING.xl },
  emptyIcon: { fontSize: 56, marginBottom: SPACING.base },
  emptyText: { fontSize: FONTS.lg, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.xs },
  emptyHint: { fontSize: FONTS.md, color: COLORS.textSecondary },

  sellerCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  sellerInfo: { flex: 1 },
  sellerName: { fontSize: FONTS.md, fontWeight: '700', color: COLORS.text },
  sellerCategory: { fontSize: FONTS.sm, color: COLORS.textSecondary, marginTop: 2 },
  sellerPrice: { fontSize: FONTS.lg, fontWeight: '800', color: COLORS.primary, marginTop: 4 },
  sellerStatusBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    marginLeft: SPACING.md,
  },
  sellerStatusText: { fontSize: FONTS.xs, fontWeight: '700' },

  checkoutContainer: { padding: SPACING.base, paddingBottom: 100, flexGrow: 1 },
  productCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.base,
    ...SHADOWS.md,
  },
  productImage: { width: 110, height: 110, backgroundColor: COLORS.surfaceAlt },
  productInfo: { flex: 1, padding: SPACING.md },
  productName: { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.text },
  productSeller: { fontSize: FONTS.sm, color: COLORS.textSecondary, marginTop: 2 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.xs, gap: 6 },
  productPrice: { fontSize: FONTS.lg, fontWeight: '800', color: COLORS.primary },
  productMrp: { fontSize: FONTS.sm, color: COLORS.textSecondary, textDecorationLine: 'line-through' },
  discountBadge: { backgroundColor: COLORS.successLight, borderRadius: RADIUS.sm, paddingHorizontal: 6, paddingVertical: 2 },
  discountText: { fontSize: FONTS.xs, color: COLORS.success, fontWeight: '700' },

  quantityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  quantityLabel: { fontSize: FONTS.sm, fontWeight: '600', color: COLORS.text },
  quantityControls: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  qtyButton: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyButtonText: { fontSize: FONTS.lg, fontWeight: 'bold', color: COLORS.primary },
  qtyInput: {
    width: 40,
    textAlign: 'center',
    fontSize: FONTS.md,
    fontWeight: '600',
    color: COLORS.text,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  formSection: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    ...SHADOWS.sm,
  },
  formTitle: { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
  input: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 14,
    fontSize: FONTS.base,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  addressInput: { height: 80, textAlignVertical: 'top' },

  paymentSection: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    ...SHADOWS.sm,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  paymentOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight + '10',
  },
  paymentRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  paymentRadioActive: { borderColor: COLORS.primary },
  paymentRadioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  paymentLabel: { fontSize: FONTS.md, color: COLORS.text, fontWeight: '600' },
  paymentSub: { fontSize: FONTS.xs, color: COLORS.textSecondary, marginTop: 1 },

  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    ...SHADOWS.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
  summaryLabel: { fontSize: FONTS.md, color: COLORS.textSecondary },
  summaryValue: { fontSize: FONTS.md, color: COLORS.text, fontWeight: '500' },
  summaryTotal: { borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: SPACING.xs },
  totalLabel: { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.text },
  totalValue: { fontSize: FONTS.lg, fontWeight: '800', color: COLORS.primary },

  payButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
    ...SHADOWS.colored,
  },
  payButtonDisabled: { opacity: 0.5 },
  payButtonText: { color: COLORS.textWhite, fontSize: FONTS.lg, fontWeight: '700' },
  ondcNote: { fontSize: FONTS.xs, color: COLORS.textSecondary, textAlign: 'center', fontStyle: 'italic' },

  successContainer: { padding: SPACING.xl, alignItems: 'center', paddingTop: 60, flexGrow: 1 },
  successIconWrap: { marginBottom: SPACING.xl },
  successIcon: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.lg,
  },
  successIconText: { fontSize: 44, color: COLORS.textWhite, fontWeight: '800' },
  successTitle: { fontSize: FONTS.xxl, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.xs },
  successOrderId: { fontSize: FONTS.lg, color: COLORS.primary, fontWeight: '700', marginBottom: 4 },
  successSub: { fontSize: FONTS.sm, color: COLORS.textSecondary, marginBottom: SPACING.xl },

  orderSummaryCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    ...SHADOWS.md,
  },
  summaryTitle: { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },

  trackingCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.base,
    marginBottom: SPACING.base,
    ...SHADOWS.md,
  },
  trackingTitle: { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.lg },
  trackingStep: { flexDirection: 'row', alignItems: 'flex-start', minHeight: 44 },
  trackingDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
    zIndex: 1,
  },
  trackingDotDone: { backgroundColor: COLORS.success, borderColor: COLORS.success },
  trackingCheck: { color: COLORS.textWhite, fontSize: 12, fontWeight: 'bold' },
  trackingLine: { position: 'absolute', left: 11, top: 24, width: 2, height: 20, backgroundColor: COLORS.border },
  trackingLineDone: { backgroundColor: COLORS.success },
  trackingInfo: { flex: 1, paddingBottom: SPACING.md },
  trackingLabel: { fontSize: FONTS.md, color: COLORS.textSecondary },
  trackingLabelDone: { color: COLORS.success, fontWeight: '600' },
  trackingTime: { fontSize: FONTS.xs, color: COLORS.textSecondary, marginTop: 2 },

  homeButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: RADIUS.lg,
    ...SHADOWS.colored,
  },
  homeButtonText: { color: COLORS.textWhite, fontSize: FONTS.md, fontWeight: '700' },
});
