import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  TextInput, 
  Alert 
} from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, SHADOWS } from '../components/Theme';
import { AppHeader, CustomInput, CustomButton } from '../components/CommonComponents';
import { Ionicons, Feather } from '@expo/vector-icons';
import { 
  maskCardNumber, 
  maskExpiry, 
  maskCPF 
} from '../utils/validators';

// ==========================================
// 1. CART SCREEN
// ==========================================
export const CartScreen = () => {
  const { 
    cart, 
    updateCartQty, 
    removeFromCart, 
    coupon, 
    applyCoupon, 
    navigate, 
    level 
  } = useApp();

  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState(null);

  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const shipping = level === 'Ouro' ? 0 : (cart.length > 0 ? 15.00 : 0);
  
  let discount = 0;
  if (coupon) {
    if (coupon.type === 'percentage') {
      discount = subtotal * (coupon.value / 100);
    } else {
      discount = coupon.value;
    }
  }

  const total = Math.max(0, subtotal + shipping - discount);

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) {
      setCouponError('Digite um código de cupom.');
      return;
    }
    setCouponError(null);
    const res = applyCoupon(couponCode);
    if (res.success) {
      Alert.alert('Sucesso', res.message);
      setCouponCode('');
    } else {
      setCouponError(res.message);
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    navigate('CheckoutAddress');
  };

  if (cart.length === 0) {
    return (
      <View style={styles.container}>
        <AppHeader title="Minha Sacola" />
        <View style={styles.emptyContainer}>
          <Feather name="shopping-bag" size={64} color={COLORS.textMuted} />
          <Text style={styles.emptyTitle}>Sua sacola está vazia</Text>
          <Text style={styles.emptySubtitle}>Explore nosso catálogo de moda e adicione roupas incríveis à sua sacola.</Text>
          <CustomButton
            title="Ir às Compras"
            onPress={() => navigate('Home')}
            type="primary"
            style={{ width: 180, marginTop: 16 }}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Minha Sacola" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <Text style={styles.cartCountTitle}>{cart.reduce((s, i) => s + i.quantity, 0)} itens selecionados</Text>

        {/* Cart items list */}
        {cart.map((item) => (
          <View key={item.id} style={styles.cartCard}>
            <Image source={{ uri: item.product.image }} style={styles.cartItemImage} />
            
            <View style={styles.cartItemDetails}>
              <Text style={styles.cartItemName} numberOfLines={1}>{item.product.name}</Text>
              <Text style={styles.cartItemSpecs}>
                Tamanho: {item.size}  |  Cor: <View style={[styles.miniColorCircle, { backgroundColor: item.color }]} />
              </Text>
              <Text style={styles.cartItemPrice}>R$ {item.product.price.toFixed(2)}</Text>
              
              {/* Qty controls */}
              <View style={styles.qtyRow}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateCartQty(item.id, -1)}>
                  <Feather name="minus" size={14} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.qtyText}>{item.quantity}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => updateCartQty(item.id, 1)}>
                  <Feather name="plus" size={14} color={COLORS.text} />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.removeBtn} onPress={() => removeFromCart(item.id)}>
              <Ionicons name="close-circle-outline" size={22} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>
        ))}

        {/* Coupon Input */}
        <View style={styles.couponContainer}>
          <View style={styles.couponInputWrapper}>
            <TextInput
              style={styles.couponInput}
              placeholder="Cupom de desconto"
              placeholderTextColor={COLORS.textMuted}
              value={couponCode}
              onChangeText={(val) => {
                setCouponCode(val);
                if (couponError) setCouponError(null);
              }}
              autoCapitalize="characters"
            />
            <TouchableOpacity style={styles.couponApplyBtn} onPress={handleApplyCoupon}>
              <Text style={styles.couponApplyText}>Aplicar</Text>
            </TouchableOpacity>
          </View>
          {couponError && <Text style={styles.couponErrorText}>{couponError}</Text>}
          {coupon && (
            <View style={styles.couponSuccessBadge}>
              <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
              <Text style={styles.couponSuccessText}>Cupom {coupon.code} ativo (-R$ {discount.toFixed(2)})</Text>
            </View>
          )}
        </View>

        {/* Price Breakdown */}
        <View style={styles.billContainer}>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Subtotal</Text>
            <Text style={styles.billValue}>R$ {subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Frete</Text>
            <Text style={styles.billValue}>
              {shipping === 0 ? <Text style={{ color: COLORS.success, fontWeight: 'bold' }}>Grátis</Text> : `R$ ${shipping.toFixed(2)}`}
            </Text>
          </View>
          {discount > 0 && (
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Desconto</Text>
              <Text style={[styles.billValue, { color: COLORS.error }]}>- R$ {discount.toFixed(2)}</Text>
            </View>
          )}
          <View style={styles.billDivider} />
          <View style={[styles.billRow, { marginTop: 8 }]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>R$ {total.toFixed(2)}</Text>
          </View>
        </View>

        <CustomButton
          title="Finalizar compra"
          onPress={handleCheckout}
          type="primary"
          style={{ marginHorizontal: 16, marginTop: 16 }}
        />
      </ScrollView>
    </View>
  );
};

// ==========================================
// 2. CHECKOUT ADDRESS SCREEN
// ==========================================
export const CheckoutAddressScreen = () => {
  const { navigate } = useApp();
  
  // Address fields
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [reference, setReference] = useState('');

  const [errors, setErrors] = useState({});

  // Cep mask auto format
  const handleCepChange = (val) => {
    const clean = val.replace(/[^\d]/g, '');
    let formatted = clean;
    if (clean.length > 5) {
      formatted = `${clean.slice(0, 5)}-${clean.slice(5, 8)}`;
    }
    setCep(formatted);
    if (errors.cep) setErrors({ ...errors, cep: null });
  };

  const handleContinue = () => {
    const errs = {};
    if (!cep || cep.replace(/[^\d]/g, '').length !== 8) errs.cep = 'Digite um CEP válido com 8 dígitos.';
    if (!street.trim()) errs.street = 'Nome da rua é obrigatório.';
    if (!number.trim()) errs.number = 'Número é obrigatório.';
    if (!neighborhood.trim()) errs.neighborhood = 'Bairro é obrigatório.';
    if (!city.trim()) errs.city = 'Cidade é obrigatória.';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      Alert.alert('Dados Incompletos', 'Por favor, corrija os erros no endereço de entrega.');
      return;
    }

    const deliveryAddress = `${street}, ${number} - ${neighborhood}, ${city} - CEP: ${cep}`;
    navigate('CheckoutPayment', { deliveryAddress });
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Endereço de Entrega" showBack />
      
      {/* Progress steps */}
      <View style={styles.progressRow}>
        <View style={[styles.stepDot, styles.stepDotActive]}><Text style={styles.stepNum}>1</Text></View>
        <View style={styles.stepLine} />
        <View style={styles.stepDot}><Text style={styles.stepNum}>2</Text></View>
        <View style={styles.stepLine} />
        <View style={styles.stepDot}><Text style={styles.stepNum}>3</Text></View>
      </View>

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingHorizontal: 16 }]}>
        <Text style={styles.formTitle}>Onde devemos entregar seu pedido?</Text>

        <CustomInput
          label="CEP"
          placeholder="00000-000"
          value={cep}
          onChangeText={handleCepChange}
          error={errors.cep}
          keyboardType="numeric"
          maxLength={9}
          icon="map-pin"
        />

        <CustomInput
          label="Rua"
          placeholder="Nome da rua"
          value={street}
          onChangeText={(val) => {
            setStreet(val);
            if (errors.street) setErrors({ ...errors, street: null });
          }}
          error={errors.street}
          icon="home"
        />

        <View style={styles.inputSplitRow}>
          <View style={{ width: '48%' }}>
            <CustomInput
              label="Número / Apto"
              placeholder="Ex: 123"
              value={number}
              onChangeText={(val) => {
                setNumber(val);
                if (errors.number) setErrors({ ...errors, number: null });
              }}
              error={errors.number}
            />
          </View>
          <View style={{ width: '48%' }}>
            <CustomInput
              label="Bairro"
              placeholder="Nome do bairro"
              value={neighborhood}
              onChangeText={(val) => {
                setNeighborhood(val);
                if (errors.neighborhood) setErrors({ ...errors, neighborhood: null });
              }}
              error={errors.neighborhood}
            />
          </View>
        </View>

        <CustomInput
          label="Cidade"
          placeholder="Cidade / Estado"
          value={city}
          onChangeText={(val) => {
            setCity(val);
            if (errors.city) setErrors({ ...errors, city: null });
          }}
          error={errors.city}
          icon="globe"
        />

        <CustomInput
          label="Ponto de referência (Opcional)"
          placeholder="Ex: Próximo à padaria"
          value={reference}
          onChangeText={setReference}
          icon="info"
        />

        <CustomButton
          title="Continuar para Pagamento"
          onPress={handleContinue}
          type="primary"
          style={{ marginTop: 16 }}
        />
      </ScrollView>
    </View>
  );
};

// ==========================================
// 3. CHECKOUT PAYMENT SCREEN
// ==========================================
export const CheckoutPaymentScreen = () => {
  const { screenParams, addOrder, navigate } = useApp();
  const deliveryAddress = screenParams.deliveryAddress;

  const [paymentMethod, setPaymentMethod] = useState('Cartão'); // Cartão, Pix, Boleto

  // Card details
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [installments, setInstallments] = useState(1);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleConfirmOrder = async () => {
    if (paymentMethod === 'Cartão') {
      const errs = {};
      if (cardNumber.replace(/[^\d]/g, '').length !== 16) errs.cardNumber = 'Número de cartão deve conter 16 dígitos.';
      if (!expiry || expiry.length !== 5) errs.expiry = 'Data de validade inválida (MM/AA).';
      if (cvv.length < 3 || cvv.length > 4) errs.cvv = 'CVV inválido.';
      if (!cardName.trim()) errs.cardName = 'Nome impresso no cartão é obrigatório.';

      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        Alert.alert('Dados Incorretos', 'Por favor, corrija os dados do cartão de crédito.');
        return;
      }
    }

    setLoading(true);
    const paymentDetails = { cardNumber, installments };
    const orderCreated = await addOrder(deliveryAddress, paymentMethod, paymentDetails);
    setLoading(false);

    if (orderCreated) {
      navigate('Confirmation', { order: orderCreated });
    } else {
      Alert.alert('Erro no Pedido', 'Não foi possível confirmar o pedido. Tente novamente.');
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Forma de Pagamento" showBack />
      
      {/* Progress steps */}
      <View style={styles.progressRow}>
        <View style={[styles.stepDot, styles.stepDotActive]}><Text style={styles.stepNum}>✓</Text></View>
        <View style={styles.stepLine} />
        <View style={[styles.stepDot, styles.stepDotActive]}><Text style={styles.stepNum}>2</Text></View>
        <View style={styles.stepLine} />
        <View style={styles.stepDot}><Text style={styles.stepNum}>3</Text></View>
      </View>

      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingHorizontal: 16 }]}>
        <Text style={styles.formTitle}>Escolha como deseja pagar</Text>

        {/* Payment Methods tabs */}
        <View style={styles.paymentTabsRow}>
          {['Cartão', 'Pix', 'Boleto'].map((method) => (
            <TouchableOpacity
              key={method}
              style={[styles.paymentTab, paymentMethod === method && styles.paymentTabActive]}
              onPress={() => setPaymentMethod(method)}
            >
              <Ionicons 
                name={method === 'Cartão' ? 'card-outline' : method === 'Pix' ? 'qr-code-outline' : 'barcode-outline'} 
                size={18} 
                color={paymentMethod === method ? COLORS.text : COLORS.textMuted} 
              />
              <Text style={[styles.paymentTabText, paymentMethod === method && styles.paymentTabTextActive]}>{method}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {paymentMethod === 'Cartão' ? (
          <View style={styles.cardForm}>
            <CustomInput
              label="Número do cartão"
              placeholder="0000 0000 0000 0000"
              value={cardNumber}
              onChangeText={(val) => {
                setCardNumber(maskCardNumber(val));
                if (errors.cardNumber) setErrors({ ...errors, cardNumber: null });
              }}
              error={errors.cardNumber}
              keyboardType="numeric"
              maxLength={19}
              icon="credit-card"
            />

            <View style={styles.inputSplitRow}>
              <View style={{ width: '48%' }}>
                <CustomInput
                  label="Validade"
                  placeholder="MM/AA"
                  value={expiry}
                  onChangeText={(val) => {
                    setExpiry(maskExpiry(val));
                    if (errors.expiry) setErrors({ ...errors, expiry: null });
                  }}
                  error={errors.expiry}
                  keyboardType="numeric"
                  maxLength={5}
                  icon="calendar"
                />
              </View>
              <View style={{ width: '48%' }}>
                <CustomInput
                  label="CVV"
                  placeholder="000"
                  value={cvv}
                  onChangeText={(val) => {
                    setCvv(val.replace(/[^\d]/g, ''));
                    if (errors.cvv) setErrors({ ...errors, cvv: null });
                  }}
                  error={errors.cvv}
                  keyboardType="numeric"
                  maxLength={4}
                  icon="shield"
                />
              </View>
            </View>

            <CustomInput
              label="Nome no cartão"
              placeholder="Ex: JOAO D SILVA"
              value={cardName}
              onChangeText={(val) => {
                setCardName(val.toUpperCase());
                if (errors.cardName) setErrors({ ...errors, cardName: null });
              }}
              error={errors.cardName}
              icon="user"
            />

            {/* Installments selector */}
            <Text style={styles.inputLabel}>Parcelas</Text>
            <View style={styles.installmentsContainer}>
              {[1, 2, 3, 4, 6].map((inst) => (
                <TouchableOpacity
                  key={inst}
                  style={[styles.instBox, installments === inst && styles.instBoxActive]}
                  onPress={() => setInstallments(inst)}
                >
                  <Text style={[styles.instBoxText, installments === inst && styles.instBoxTextActive]}>
                    {inst}x
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : paymentMethod === 'Pix' ? (
          <View style={styles.offlinePayContainer}>
            <Ionicons name="qr-code" size={64} color={COLORS.text} style={{ marginBottom: 12 }} />
            <Text style={styles.offlinePayTitle}>Pagamento via Pix</Text>
            <Text style={styles.offlinePayDesc}>
              Ao confirmar o pedido, um código Pix "Copia e Cola" e o QR Code correspondente serão gerados. O pedido será processado assim que o pagamento for concluído.
            </Text>
            <View style={styles.pointsNotification}>
              <Text style={styles.pointsNotificationText}>+150 Pontos de Recompensa ao pagar!</Text>
            </View>
          </View>
        ) : (
          <View style={styles.offlinePayContainer}>
            <Ionicons name="barcode" size={64} color={COLORS.text} style={{ marginBottom: 12 }} />
            <Text style={styles.offlinePayTitle}>Pagamento via Boleto Bancário</Text>
            <Text style={styles.offlinePayDesc}>
              O boleto será gerado após a confirmação. O prazo de compensação bancária é de até 3 dias úteis. A entrega se inicia após a compensação.
            </Text>
          </View>
        )}

        <CustomButton
          title={loading ? "Processando..." : "Confirmar Pedido"}
          onPress={handleConfirmOrder}
          type="primary"
          disabled={loading}
          style={{ marginTop: 24 }}
        />
      </ScrollView>
    </View>
  );
};

// ==========================================
// 4. ORDER CONFIRMATION SCREEN
// ==========================================
export const ConfirmationScreen = () => {
  const { navigate, screenParams } = useApp();
  const order = screenParams.order || {};

  return (
    <View style={styles.container}>
      <AppHeader title="Pedido Confirmado" />
      
      {/* Progress steps */}
      <View style={styles.progressRow}>
        <View style={[styles.stepDot, styles.stepDotActive]}><Text style={styles.stepNum}>✓</Text></View>
        <View style={styles.stepLine} />
        <View style={[styles.stepDot, styles.stepDotActive]}><Text style={styles.stepNum}>✓</Text></View>
        <View style={styles.stepLine} />
        <View style={[styles.stepDot, styles.stepDotActive]}><Text style={styles.stepNum}>✓</Text></View>
      </View>

      <ScrollView contentContainerStyle={styles.confirmationScroll}>
        <View style={styles.successBadgeContainer}>
          <View style={styles.successIconOuter}>
            <Ionicons name="checkmark-sharp" size={48} color={COLORS.text} />
          </View>
        </View>

        <Text style={styles.confirmTitle}>Pedido Realizado com Sucesso!</Text>
        <Text style={styles.confirmOrderNumber}>Número do Pedido: {order.id}</Text>

        {/* Order Details summary box */}
        <View style={styles.summaryBox}>
          <Text style={styles.summaryHeader}>Resumo do Pedido</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Forma de Pagamento:</Text>
            <Text style={styles.summaryValue}>{order.paymentMethod}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Pago:</Text>
            <Text style={styles.summaryValue}>R$ {order.total ? order.total.toFixed(2) : '0,00'}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Prazo Estimado:</Text>
            <Text style={styles.summaryValue}>5-7 dias úteis</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Endereço:</Text>
            <Text style={[styles.summaryValue, { flex: 1, textAlign: 'right' }]} numberOfLines={2}>
              {order.address}
            </Text>
          </View>
        </View>

        {/* Gamification Points Message */}
        <View style={styles.pointsEarnedBox}>
          <Ionicons name="gift-outline" size={24} color={COLORS.text} style={{ marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.pointsEarnedTitle}>+150 Pontos GW Ganhos!</Text>
            <Text style={styles.pointsEarnedDesc}>Seus pontos de recompensa foram creditados no seu Perfil.</Text>
          </View>
        </View>

        {/* Navigation Buttons */}
        <CustomButton
          title="Rastrear Pedido"
          onPress={() => navigate('Orders')}
          type="primary"
          style={{ width: '100%', marginTop: 24 }}
        />
        <CustomButton
          title="Continuar Comprando"
          onPress={() => navigate('Home')}
          type="outline"
          style={{ width: '100%', marginTop: 8 }}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    marginTop: 64,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  cartCountTitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginVertical: 12,
  },

  // Cart item styles
  cartCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    alignItems: 'center',
    position: 'relative',
    ...SHADOWS.small,
  },
  cartItemImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  cartItemDetails: {
    marginLeft: 12,
    flex: 1,
    justifyContent: 'center',
  },
  cartItemName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    paddingRight: 20,
  },
  cartItemSpecs: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniColorCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 0.5,
    borderColor: '#CCCCCC',
  },
  cartItemPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  qtyBtn: {
    padding: 4,
    width: 24,
    alignItems: 'center',
  },
  qtyText: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
  },
  removeBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
  },

  // Coupon styles
  couponContainer: {
    backgroundColor: COLORS.surface,
    padding: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
    ...SHADOWS.small,
  },
  couponInputWrapper: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    height: 40,
    overflow: 'hidden',
  },
  couponInput: {
    flex: 1,
    paddingHorizontal: 12,
    color: COLORS.text,
    fontSize: 13,
  },
  couponApplyBtn: {
    backgroundColor: COLORS.primary,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.accent,
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  couponApplyText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  couponErrorText: {
    fontSize: 11,
    color: COLORS.error,
    marginTop: 6,
  },
  couponSuccessBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  couponSuccessText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.success,
    marginLeft: 6,
  },

  // Bill calculations
  billContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginHorizontal: 16,
    ...SHADOWS.small,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  billLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  billValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '600',
  },
  billDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  // Checkout steps progress UI
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E5E5EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: {
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  stepNum: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  stepLine: {
    width: 40,
    height: 3,
    backgroundColor: '#E5E5EA',
    marginHorizontal: 4,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginVertical: 16,
  },
  inputSplitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  // Payment Screens Tabs
  paymentTabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  paymentTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 12,
    marginHorizontal: 4,
    backgroundColor: '#F9FAFB',
  },
  paymentTabActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.primary,
  },
  paymentTabText: {
    marginLeft: 6,
    fontWeight: 'bold',
    fontSize: 13,
    color: COLORS.textMuted,
  },
  paymentTabTextActive: {
    color: COLORS.text,
  },
  cardForm: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    ...SHADOWS.small,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  installmentsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  instBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    width: 48,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
  instBoxActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.primary,
  },
  instBoxText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.textMuted,
  },
  instBoxTextActive: {
    color: COLORS.text,
  },
  offlinePayContainer: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 24,
    ...SHADOWS.small,
  },
  offlinePayTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  offlinePayDesc: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
    textAlign: 'center',
  },
  pointsNotification: {
    backgroundColor: '#FFF9C4',
    borderColor: COLORS.primary,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 16,
  },
  pointsNotificationText: {
    fontWeight: 'bold',
    fontSize: 12,
    color: '#F57F17',
  },

  // Confirmation screen styles
  confirmationScroll: {
    padding: 24,
    alignItems: 'center',
  },
  successBadgeContainer: {
    marginTop: 16,
    marginBottom: 20,
  },
  successIconOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: COLORS.success,
    borderWidth: 2,
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  confirmOrderNumber: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginVertical: 8,
    fontWeight: '600',
  },
  summaryBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    width: '100%',
    padding: 16,
    marginVertical: 16,
    ...SHADOWS.small,
  },
  summaryHeader: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 8,
    marginBottom: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  summaryValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  pointsEarnedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.accent,
    padding: 16,
    width: '100%',
    ...SHADOWS.small,
  },
  pointsEarnedTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  pointsEarnedDesc: {
    fontSize: 11,
    color: COLORS.text,
    opacity: 0.8,
    marginTop: 2,
  }
});
