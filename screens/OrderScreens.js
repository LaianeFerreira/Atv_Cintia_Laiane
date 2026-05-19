import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Clipboard, 
  Alert, 
  Image 
} from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, SHADOWS } from '../components/Theme';
import { AppHeader, StarsRating, CustomInput, CustomButton } from '../components/CommonComponents';
import { Ionicons, Feather } from '@expo/vector-icons';

// Fallback dummy order for demonstration if user has not placed orders yet
const DEMO_ORDERS = [
  {
    id: "PED-0042",
    date: "16/05/2026",
    total: 1057.00,
    status: "Em trânsito",
    trackingCode: "BR123456789SP",
    address: "Rua das Flores, 123 - São Paulo",
    items: [
      { product: { name: "Fone Bluetooth Pro Max", price: 349.00, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200" }, quantity: 1, color: "#4A3B32", size: "Único" },
      { product: { name: "Camiseta Algodão Egípcio Premium", price: 129.90, image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200" }, quantity: 2, color: "#1E1E24", size: "M" }
    ]
  },
  {
    id: "PED-0039",
    date: "02/05/2026",
    total: 349.00,
    status: "Entregue",
    trackingCode: "BR987654321SP",
    address: "Rua das Flores, 123 - São Paulo",
    items: [
      { product: { name: "Trench Coat Impermeável", price: 459.90, image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=200" }, quantity: 1, color: "#D2B48C", size: "G" }
    ]
  }
];

// ==========================================
// 1. ORDERS LIST SCREEN
// ==========================================
export const OrdersScreen = () => {
  const { orders, navigate } = useApp();
  const [activeTab, setActiveTab] = useState('Todos'); // Todos, Em andamento, Entregues

  // Use orders from context, fallback to DEMO_ORDERS if empty
  const displayOrders = orders.length > 0 ? orders : DEMO_ORDERS;

  const filteredOrders = displayOrders.filter(order => {
    if (activeTab === 'Em andamento') return order.status === 'Em trânsito';
    if (activeTab === 'Entregues') return order.status === 'Entregue';
    return true;
  });

  return (
    <View style={styles.container}>
      <AppHeader title="Meus Pedidos" />
      
      {/* Order Status Tabs */}
      <View style={styles.tabsRow}>
        {['Todos', 'Em andamento', 'Entregues'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderCardHeader}>
                <View>
                  <Text style={styles.orderId}>#{order.id}</Text>
                  <Text style={styles.orderDate}>{order.date}</Text>
                </View>
                <View style={[
                  styles.statusTag, 
                  order.status === 'Entregue' ? styles.statusTagDelivered : styles.statusTagTransit
                ]}>
                  <Text style={[
                    styles.statusTagText,
                    order.status === 'Entregue' ? styles.statusTagTextDelivered : styles.statusTagTextTransit
                  ]}>
                    {order.status}
                  </Text>
                </View>
              </View>

              <View style={styles.orderDivider} />

              {/* Items Summary */}
              {order.items.map((item, idx) => (
                <View key={idx} style={styles.miniItemRow}>
                  <Text style={styles.miniItemQty}>{item.quantity}x</Text>
                  <Text style={styles.miniItemName} numberOfLines={1}>{item.product.name}</Text>
                  <Text style={styles.miniItemPrice}>R$ {(item.product.price * item.quantity).toFixed(2)}</Text>
                </View>
              ))}

              <View style={styles.orderDivider} />

              <View style={styles.orderCardFooter}>
                <Text style={styles.orderTotalLabel}>Total: <Text style={styles.orderTotalValue}>R$ {order.total.toFixed(2)}</Text></Text>
                
                <View style={styles.actionButtonsRow}>
                  <TouchableOpacity 
                    style={styles.actionBtnOutline}
                    onPress={() => navigate('Tracking', { order })}
                  >
                    <Text style={styles.actionBtnText}>Rastrear</Text>
                  </TouchableOpacity>

                  {order.status === 'Entregue' ? (
                    <TouchableOpacity 
                      style={styles.actionBtnPrimary}
                      onPress={() => navigate('ReviewProduct', { product: order.items[0].product })}
                    >
                      <Text style={styles.actionBtnTextActive}>Avaliar</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity 
                      style={styles.actionBtnOutline}
                      onPress={() => navigate('ReturnExchange', { product: order.items[0].product, orderId: order.id })}
                    >
                      <Text style={styles.actionBtnText}>Troca/Devolução</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Feather name="box" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Nenhum pedido encontrado</Text>
            <Text style={styles.emptySubtitle}>Você não possui pedidos nesta categoria.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

// ==========================================
// 2. TRACKING SCREEN
// ==========================================
export const TrackingScreen = () => {
  const { screenParams } = useApp();
  const order = screenParams.order || DEMO_ORDERS[0];

  const handleCopyCode = () => {
    Clipboard.setString(order.trackingCode);
    Alert.alert('Sucesso', 'Código de rastreamento copiado para a área de transferência!');
  };

  // Tracking Timeline steps
  const steps = [
    { title: 'Saiu para entrega', time: 'Hoje, 10:14 - Transportadora GW', desc: 'Objeto saiu para entrega ao destinatário.', done: true, current: order.status !== 'Entregue' },
    { title: 'Chegou ao centro de distribuição', time: 'Ontem, 08:00 - Triagem São Paulo', desc: 'Objeto recebido no centro de distribuição regional.', done: true, current: false },
    { title: 'Objeto postado', time: '17/05/2026, 14:22 - Agência Central', desc: 'Objeto postado pelo remetente GoldenWear.', done: true, current: false },
    { title: 'Pagamento aprovado', time: '16/05/2026, 10:05 - Processamento', desc: 'Transação confirmada e integrada no sistema.', done: true, current: false }
  ];

  return (
    <View style={styles.container}>
      <AppHeader title="Rastreamento de Pedido" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Order Details Header */}
        <View style={styles.trackingHeaderCard}>
          <Text style={styles.trackingHeaderId}>Pedido #{order.id}</Text>
          <Text style={styles.trackingHeaderEst}>Previsão de entrega: 5-7 dias úteis</Text>
          <View style={[styles.statusTag, styles.statusTagTransit, { marginTop: 8 }]}>
            <Text style={[styles.statusTagText, styles.statusTagTextTransit]}>{order.status}</Text>
          </View>
        </View>

        {/* Copy Tracking Code box */}
        <View style={styles.codeCopyCard}>
          <Text style={styles.codeCopyLabel}>Código de Rastreamento</Text>
          <View style={styles.codeCopyRow}>
            <Text style={styles.codeCopyText}>{order.trackingCode}</Text>
            <TouchableOpacity style={styles.codeCopyBtn} onPress={handleCopyCode}>
              <Feather name="copy" size={16} color={COLORS.text} style={{ marginRight: 6 }} />
              <Text style={styles.codeCopyBtnText}>Copiar</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Timeline */}
        <Text style={styles.timelineTitle}>Histórico de Atualizações</Text>
        <View style={styles.timelineContainer}>
          {steps.map((step, idx) => (
            <View key={idx} style={styles.timelineRow}>
              
              <View style={styles.timelineLeftCol}>
                <View style={[
                  styles.timelineDot,
                  step.done && styles.timelineDotDone,
                  step.current && styles.timelineDotCurrent
                ]}>
                  {step.current && <View style={styles.timelineDotInner} />}
                </View>
                {idx < steps.length - 1 && <View style={styles.timelineLine} />}
              </View>

              <View style={styles.timelineRightCol}>
                <Text style={[styles.stepTitleText, step.current && styles.stepTitleTextCurrent]}>{step.title}</Text>
                <Text style={styles.stepTimeText}>{step.time}</Text>
                <Text style={styles.stepDescText}>{step.desc}</Text>
              </View>

            </View>
          ))}
        </View>

      </ScrollView>
    </View>
  );
};

// ==========================================
// 3. REVIEW PRODUCT SCREEN
// ==========================================
export const ReviewProductScreen = () => {
  const { screenParams, addProductReview, goBack } = useApp();
  const product = screenParams.product || DEMO_ORDERS[0].items[0].product;

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = () => {
    if (!title.trim()) {
      setError('Por favor, digite um título para sua avaliação.');
      return;
    }
    if (!comment.trim()) {
      setError('Por favor, digite um comentário.');
      return;
    }
    setError(null);
    addProductReview(product.id, rating, title, comment);
    Alert.alert(
      'Avaliação Enviada',
      'Muito obrigado! Sua avaliação foi registrada com sucesso e você ganhou +50 Pontos de Recompensa!',
      [{ text: 'OK', onPress: () => goBack() }]
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Avaliar Produto" showBack />
      <ScrollView contentContainerStyle={[styles.scrollContent, { padding: 16 }]}>
        
        {/* Product mini card */}
        <View style={styles.miniProductCard}>
          <Image source={{ uri: product.image }} style={styles.miniProductImg} />
          <View style={styles.miniProductInfo}>
            <Text style={styles.miniProductName} numberOfLines={1}>{product.name}</Text>
            <Text style={styles.miniProductPrice}>R$ {product.price.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.reviewFormCard}>
          <Text style={styles.formSectionLabel}>Sua nota para o produto:</Text>
          <View style={styles.starsWrapper}>
            <StarsRating rating={rating} size={36} interactive onRatingChange={setRating} />
          </View>

          <CustomInput
            label="Título da avaliação"
            placeholder="Resuma sua opinião em poucas palavras"
            value={title}
            onChangeText={(val) => {
              setTitle(val);
              if (error) setError(null);
            }}
            icon="edit-3"
          />

          <CustomInput
            label="Comentário detalhado"
            placeholder="Conte-nos o que achou do tecido, costura e tamanho do produto..."
            value={comment}
            onChangeText={(val) => {
              setComment(val);
              if (error) setError(null);
            }}
            multiline
            numberOfLines={4}
            style={{ height: 100, textAlignVertical: 'top' }}
          />

          {error && <Text style={styles.formErrorText}>{error}</Text>}

          <TouchableOpacity style={styles.addPhotosBtn} onPress={() => Alert.alert('Anexar Mídia', 'Funcionalidade de câmera indisponível no simulador.')}>
            <Feather name="camera" size={16} color={COLORS.text} style={{ marginRight: 8 }} />
            <Text style={styles.addPhotosText}>Adicionar Fotos ou Vídeo</Text>
          </TouchableOpacity>

          <CustomButton
            title="Enviar avaliação (+50 pts)"
            onPress={handleSubmit}
            type="primary"
            style={{ marginTop: 16 }}
          />
        </View>

      </ScrollView>
    </View>
  );
};

// ==========================================
// 4. RETURN / EXCHANGE SCREEN
// ==========================================
export const ReturnExchangeScreen = () => {
  const { screenParams, goBack } = useApp();
  const product = screenParams.product || DEMO_ORDERS[0].items[0].product;
  const orderId = screenParams.orderId || 'PED-0042';

  const [reason, setReason] = useState('Selecione o motivo...');
  const [description, setDescription] = useState('');
  const [resolution, setResolution] = useState('Reembolso'); // Reembolso, Troca, Crédito

  const [errors, setErrors] = useState({});

  const reasons = [
    'Tamanho incorreto',
    'Produto com defeito',
    'Não gostou do caimento/modelo',
    'Recebi o item errado',
    'Outros'
  ];

  const [showDropdown, setShowDropdown] = useState(false);

  const handleSubmit = () => {
    const errs = {};
    if (reason === 'Selecione o motivo...') errs.reason = 'Selecione um motivo válido.';
    if (!description.trim()) errs.description = 'Descreva brevemente o problema com o produto.';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    Alert.alert(
      'Solicitação Registrada',
      `Sua solicitação de ${resolution.toLowerCase()} para o pedido #${orderId} foi aberta com sucesso. Em breve você receberá as instruções de postagem reversa por e-mail.`,
      [{ text: 'Entendido', onPress: () => goBack() }]
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Devolução / Troca" showBack />
      <ScrollView contentContainerStyle={[styles.scrollContent, { padding: 16 }]}>
        
        {/* Product Card */}
        <View style={styles.miniProductCard}>
          <Image source={{ uri: product.image }} style={styles.miniProductImg} />
          <View style={styles.miniProductInfo}>
            <Text style={styles.miniProductName} numberOfLines={1}>{product.name}</Text>
            <Text style={styles.miniProductPrice}>Pedido #{orderId}</Text>
          </View>
        </View>

        <View style={styles.reviewFormCard}>
          
          {/* Reason Selection */}
          <Text style={styles.inputLabel}>Motivo da solicitação</Text>
          <TouchableOpacity 
            style={[styles.dropdownTrigger, errors.reason && styles.dropdownTriggerError]}
            onPress={() => setShowDropdown(!showDropdown)}
          >
            <Text style={[styles.dropdownValueText, reason === 'Selecione o motivo...' && { color: COLORS.textMuted }]}>{reason}</Text>
            <Ionicons name={showDropdown ? "chevron-up" : "chevron-down"} size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
          {errors.reason && <Text style={styles.formErrorText}>{errors.reason}</Text>}

          {showDropdown && (
            <View style={styles.dropdownMenu}>
              {reasons.map((r) => (
                <TouchableOpacity
                  key={r}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setReason(r);
                    setShowDropdown(false);
                    if (errors.reason) setErrors({ ...errors, reason: null });
                  }}
                >
                  <Text style={styles.dropdownItemText}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Description Textarea */}
          <CustomInput
            label="Descrição do problema"
            placeholder="Descreva o motivo da devolução ou troca do produto..."
            value={description}
            onChangeText={(val) => {
              setDescription(val);
              if (errors.description) setErrors({ ...errors, description: null });
            }}
            multiline
            numberOfLines={4}
            error={errors.description}
            style={{ height: 100, textAlignVertical: 'top' }}
          />

          {/* Resolution buttons */}
          <Text style={styles.inputLabel}>Tipo de resolução desejado</Text>
          <View style={styles.resolutionContainer}>
            {['Reembolso', 'Troca', 'Crédito em conta'].map((res) => (
              <TouchableOpacity
                key={res}
                style={[styles.resBox, resolution === res && styles.resBoxActive]}
                onPress={() => setResolution(res)}
              >
                <Text style={[styles.resBoxText, resolution === res && styles.resBoxTextActive]}>
                  {res}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Warning label */}
          <View style={styles.warningAlert}>
            <Ionicons name="warning-outline" size={16} color="#D84315" style={{ marginRight: 8 }} />
            <Text style={styles.warningAlertText}>Prazo para devolução: até 7 dias úteis após a entrega.</Text>
          </View>

          <CustomButton
            title="Confirmar Solicitação"
            onPress={handleSubmit}
            type="primary"
            style={{ marginTop: 8 }}
          />
        </View>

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
    paddingBottom: 32,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 4,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  tabButtonActive: {
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primaryDark,
  },
  tabText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  tabTextActive: {
    color: COLORS.text,
    fontWeight: 'bold',
  },

  // Order card style
  orderCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    ...SHADOWS.small,
  },
  orderCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  orderDate: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statusTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusTagTransit: {
    backgroundColor: '#FFF3E0',
  },
  statusTagDelivered: {
    backgroundColor: '#E8F5E9',
  },
  statusTagText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  statusTagTextTransit: {
    color: '#E65100',
  },
  statusTagTextDelivered: {
    color: '#1B5E20',
  },
  orderDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  miniItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  miniItemQty: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.textMuted,
    width: 24,
  },
  miniItemName: {
    fontSize: 13,
    color: COLORS.text,
    flex: 1,
  },
  miniItemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 12,
  },
  orderCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderTotalLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  orderTotalValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  actionButtonsRow: {
    flexDirection: 'row',
  },
  actionBtnOutline: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 8,
    backgroundColor: '#F9FAFB',
  },
  actionBtnPrimary: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.accent,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginLeft: 8,
  },
  actionBtnText: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '600',
  },
  actionBtnTextActive: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    marginTop: 64,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
  },

  // Tracking Screen
  trackingHeaderCard: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    alignItems: 'center',
  },
  trackingHeaderId: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  trackingHeaderEst: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  codeCopyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    ...SHADOWS.small,
  },
  codeCopyLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  codeCopyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  codeCopyText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  codeCopyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  codeCopyBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  timelineTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  timelineContainer: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    ...SHADOWS.small,
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  timelineLeftCol: {
    alignItems: 'center',
    width: 24,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#CCCCCC',
    zIndex: 1,
  },
  timelineDotDone: {
    backgroundColor: COLORS.primaryDark,
  },
  timelineDotCurrent: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    borderColor: COLORS.accent,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: '#E5E5EA',
    marginVertical: 4,
  },
  timelineRightCol: {
    flex: 1,
    marginLeft: 12,
    paddingBottom: 20,
  },
  stepTitleText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  stepTitleTextCurrent: {
    color: COLORS.text,
    fontWeight: 'bold',
  },
  stepTimeText: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginVertical: 2,
  },
  stepDescText: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 16,
  },

  // Review Product Screen
  miniProductCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    alignItems: 'center',
    marginBottom: 16,
    ...SHADOWS.small,
  },
  miniProductImg: {
    width: 48,
    height: 48,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
  },
  miniProductInfo: {
    marginLeft: 12,
    flex: 1,
  },
  miniProductName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  miniProductPrice: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  reviewFormCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    ...SHADOWS.small,
  },
  formSectionLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  starsWrapper: {
    alignItems: 'center',
    marginBottom: 20,
  },
  addPhotosBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 12,
    marginVertical: 12,
    backgroundColor: '#F9FAFB',
  },
  addPhotosText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  formErrorText: {
    color: COLORS.error,
    fontSize: 11,
    marginBottom: 10,
  },

  // Return / Exchange
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 16,
  },
  dropdownTriggerError: {
    borderColor: COLORS.error,
  },
  dropdownValueText: {
    fontSize: 14,
    color: COLORS.text,
  },
  dropdownMenu: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    marginTop: -10,
    marginBottom: 16,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
  },
  dropdownItemText: {
    fontSize: 13,
    color: COLORS.text,
  },
  resolutionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  resBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 10,
    marginHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
  },
  resBoxActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.primary,
  },
  resBoxText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.textMuted,
  },
  resBoxTextActive: {
    color: COLORS.text,
  },
  warningAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEFEA',
    borderColor: '#FFD3C4',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  warningAlertText: {
    fontSize: 11,
    color: '#D84315',
    fontWeight: '600',
    flex: 1,
  }
});
