import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  Alert, 
  Switch 
} from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, SHADOWS } from '../components/Theme';
import { AppHeader, CustomInput, CustomButton, ProductCard } from '../components/CommonComponents';
import { Ionicons, Feather, FontAwesome } from '@expo/vector-icons';
import { 
  validateEmail, 
  validatePhone, 
  validateDate, 
  maskPhone, 
  maskDate 
} from '../utils/validators';

// Helper to get initials
const getInitials = (name) => {
  if (!name) return 'U';
  const parts = name.split(' ');
  if (parts.length > 1) {
    return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

// ==========================================
// 1. PROFILE SCREEN
// ==========================================
export const ProfileScreen = () => {
  const { user, logout, navigate, points, level } = useApp();

  // Next level progress calculations
  const nextLevel = level === 'Bronze' ? 'Prata' : level === 'Prata' ? 'Ouro' : 'Máximo';
  const pointsTarget = level === 'Bronze' ? 300 : level === 'Prata' ? 1000 : 1000;
  const progressRatio = Math.min(1, points / pointsTarget);
  const remainingPoints = Math.max(0, pointsTarget - points);

  const menuItems = [
    { label: 'Meus pedidos', icon: 'receipt-outline', screen: 'Orders' },
    { label: 'Favoritos', icon: 'heart-outline', screen: 'Favorites' },
    { label: 'Recompensas (Clube GW)', icon: 'gift-outline', screen: 'Rewards' },
    { label: 'Conquistas e Resgate', icon: 'trophy-outline', screen: 'Achievements' },
    { label: 'Configurações', icon: 'settings-outline', screen: 'Settings' }
  ];

  const handleLogout = () => {
    Alert.alert(
      'Sair da Conta',
      'Tem certeza de que deseja sair de sua sessão?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sair', style: 'destructive', onPress: logout }
      ]
    );
  };

  const displayName = user ? user.name : 'Visitante';
  const displayEmail = user ? user.email : 'visitante@goldenwear.com';
  const displayInitials = getInitials(displayName);

  return (
    <View style={styles.container}>
      <AppHeader title="Meu Perfil" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatarCircle}>
            {user && user.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{displayInitials}</Text>
            )}
          </View>
          <Text style={styles.userName}>{displayName}</Text>
          <Text style={styles.userEmail}>{displayEmail}</Text>
        </View>

        {/* Gamification Progress Bar Card */}
        <View style={styles.pointsCard}>
          <View style={styles.pointsHeader}>
            <View style={[
              styles.levelBadge,
              level === 'Prata' ? styles.badgeSilver : level === 'Ouro' ? styles.badgeGold : styles.badgeBronze
            ]}>
              <Text style={styles.levelBadgeText}>Nível {level}</Text>
            </View>
            <Text style={styles.pointsLabel}>{points} / {pointsTarget} pts</Text>
          </View>

          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progressRatio * 100}%` }]} />
          </View>

          {level !== 'Ouro' ? (
            <Text style={styles.progressDescText}>{remainingPoints} pts para Nível {nextLevel}</Text>
          ) : (
            <Text style={styles.progressDescText}>Você atingiu o Nível Máximo do Clube Golden!</Text>
          )}
        </View>

        {/* Menu Items List */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, idx) => (
            <TouchableOpacity 
              key={idx} 
              style={styles.menuItem}
              onPress={() => navigate(item.screen)}
            >
              <View style={styles.menuItemLeft}>
                <Ionicons name={item.icon} size={20} color={COLORS.text} />
                <Text style={styles.menuItemText}>{item.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={[styles.menuItem, { borderBottomWidth: 0 }]} onPress={handleLogout}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
              <Text style={[styles.menuItemText, { color: COLORS.error }]}>Sair da conta</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.error} />
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
};

// ==========================================
// 2. FAVORITES SCREEN
// ==========================================
export const FavoritesScreen = () => {
  const { favorites, products, navigate } = useApp();

  const favProducts = products.filter(p => favorites.includes(p.id));

  return (
    <View style={styles.container}>
      <AppHeader title="Favoritos" showBack />
      
      {favProducts.length > 0 ? (
        <ScrollView contentContainerStyle={[styles.scrollContent, { padding: 16 }]}>
          <View style={styles.productsGrid}>
            {favProducts.map((prod) => (
              <ProductCard 
                key={prod.id} 
                product={prod} 
                onPress={() => navigate('ProductDetail', { productId: prod.id })}
              />
            ))}
          </View>
        </ScrollView>
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-dislike-outline" size={64} color={COLORS.textMuted} />
          <Text style={styles.emptyTitle}>Nenhum favorito ainda</Text>
          <Text style={styles.emptySubtitle}>Adicione peças de roupas que você adorou aos favoritos para comprá-las mais tarde.</Text>
          <CustomButton
            title="Explorar Catálogo"
            onPress={() => navigate('Home')}
            type="primary"
            style={{ width: 180, marginTop: 16 }}
          />
        </View>
      )}
    </View>
  );
};

// ==========================================
// 3. REWARDS / LOYALTY CLUB SCREEN
// ==========================================
export const RewardsScreen = () => {
  const { challenges, level } = useApp();

  const benefits = level === 'Ouro' 
    ? ['10% de cashback simulado em todas as compras', 'Frete grátis ilimitado sem valor mínimo', 'Suporte prioritário via WhatsApp', 'Brindes exclusivos nos pacotes']
    : level === 'Prata'
    ? ['5% de cashback simulado em todas as compras', '1 frete grátis por mês para resgate', 'Cupons de desconto exclusivos de nível']
    : ['Acumule pontos em compras para subir de nível e resgatar descontos'];

  return (
    <View style={styles.container}>
      <AppHeader title="Clube de Fidelidade" showBack />
      <ScrollView contentContainerStyle={[styles.scrollContent, { padding: 16 }]}>
        
        {/* Tier Details Card */}
        <View style={[
          styles.rewardTierCard,
          level === 'Prata' ? styles.tierCardSilver : level === 'Ouro' ? styles.tierCardGold : styles.tierCardBronze
        ]}>
          <Ionicons name="ribbon-outline" size={48} color={COLORS.text} style={{ marginBottom: 8 }} />
          <Text style={styles.rewardTierTitle}>Nível Atual: {level}</Text>
          <Text style={styles.rewardTierDesc}>
            Você é um cliente {level} GoldenWear. Aproveite seus benefícios e complete desafios para acumular mais pontos!
          </Text>
        </View>

        {/* Active Challenges */}
        <Text style={styles.sectionHeaderTitle}>Desafios Mensais Ativos</Text>
        
        {challenges.map((ch) => {
          const pct = ch.current / ch.target;
          return (
            <View key={ch.id} style={styles.challengeCard}>
              <View style={styles.challengeHeader}>
                <Text style={styles.challengeTitle}>{ch.title}</Text>
                <Text style={styles.challengePoints}>+{ch.points} pts</Text>
              </View>
              
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${pct * 100}%` }]} />
              </View>
              
              <View style={styles.challengeFooter}>
                <Text style={styles.challengeProgressText}>{ch.current} / {ch.target} concluídos</Text>
                {ch.done ? (
                  <View style={styles.doneBadge}>
                    <Text style={styles.doneBadgeText}>Concluído</Text>
                  </View>
                ) : null}
              </View>
            </View>
          );
        })}

        {/* Tier Benefits */}
        <Text style={styles.sectionHeaderTitle}>Benefícios do seu Nível</Text>
        <View style={styles.benefitsCard}>
          {benefits.map((b, i) => (
            <View key={i} style={styles.benefitRow}>
              <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.primaryDark} style={{ marginRight: 10 }} />
              <Text style={styles.benefitText}>{b}</Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </View>
  );
};

// ==========================================
// 4. ACHIEVEMENTS & REDEEM SCREEN
// ==========================================
export const AchievementsScreen = () => {
  const { achievements, points, redeemReward, navigate } = useApp();

  const handleRedeem = (cost, val) => {
    const res = redeemReward(cost, val);
    if (res.success) {
      Alert.alert(
        'Recompensa Resgatada',
        `${res.message} O cupom foi copiado e pode ser aplicado na tela do carrinho.`,
        [
          { text: 'Ir ao Carrinho', onPress: () => navigate('Cart') },
          { text: 'OK', style: 'cancel' }
        ]
      );
    } else {
      Alert.alert('Pontos Insuficientes', res.message);
    }
  };

  const redeemCatalog = [
    { id: '1', title: 'Desconto R$ 10,00', pointsCost: 200, discountValue: 10, desc: 'Aplicável em qualquer compra de roupas' },
    { id: '2', title: 'Cupom de Frete Grátis', pointsCost: 100, discountValue: 15, desc: 'Zera o frete no próximo pedido feito' },
    { id: '3', title: 'Desconto R$ 25,00', pointsCost: 500, discountValue: 25, desc: 'Válido para compras acima de R$ 100' }
  ];

  return (
    <View style={styles.container}>
      <AppHeader title="Conquistas & Resgate" showBack />
      <ScrollView contentContainerStyle={[styles.scrollContent, { padding: 16 }]}>
        
        {/* Point Balance Header */}
        <View style={styles.pointsBalanceCard}>
          <Text style={styles.pointsBalanceLabel}>Saldo de Pontos Acumulados</Text>
          <Text style={styles.pointsBalanceValue}>{points} <Text style={{ fontSize: 16, fontWeight: 'normal', color: COLORS.textMuted }}>pontos</Text></Text>
        </View>

        {/* Achievements Grid */}
        <Text style={styles.sectionHeaderTitle}>Minhas Conquistas</Text>
        <View style={styles.achievementsGrid}>
          {achievements.map((ach) => (
            <View key={ach.id} style={[styles.achievementItem, !ach.unlocked && styles.achievementItemLocked]}>
              <View style={[
                styles.achievementIconCircle,
                ach.unlocked ? styles.iconCircleUnlocked : styles.iconCircleLocked
              ]}>
                <FontAwesome 
                  name={ach.icon} 
                  size={20} 
                  color={ach.unlocked ? COLORS.text : COLORS.textMuted} 
                />
              </View>
              <Text style={styles.achievementName}>{ach.name}</Text>
              <Text style={styles.achievementDesc}>{ach.desc}</Text>
              {!ach.unlocked ? (
                <View style={styles.lockedBadge}>
                  <Ionicons name="lock-closed" size={10} color={COLORS.textMuted} style={{ marginRight: 2 }} />
                  <Text style={styles.lockedBadgeText}>Bloqueado</Text>
                </View>
              ) : (
                <View style={styles.unlockedBadge}>
                  <Text style={styles.unlockedBadgeText}>Desbloqueado</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Loyalty Reward Redeem Catalog */}
        <Text style={styles.sectionHeaderTitle}>Resgatar Prêmios com Pontos</Text>
        {redeemCatalog.map((reward) => (
          <View key={reward.id} style={styles.rewardRedeemCard}>
            <View style={styles.rewardRedeemLeft}>
              <Text style={styles.rewardRedeemTitle}>{reward.title}</Text>
              <Text style={styles.rewardRedeemDesc}>{reward.desc}</Text>
              <Text style={styles.rewardRedeemCost}>{reward.pointsCost} pontos</Text>
            </View>
            <TouchableOpacity 
              style={[
                styles.redeemBtn,
                points < reward.pointsCost && styles.redeemBtnDisabled
              ]}
              onPress={() => handleRedeem(reward.pointsCost, reward.discountValue)}
              disabled={points < reward.pointsCost}
            >
              <Text style={styles.redeemBtnText}>Resgatar</Text>
            </TouchableOpacity>
          </View>
        ))}

      </ScrollView>
    </View>
  );
};

// ==========================================
// 5. SETTINGS SCREEN
// ==========================================
export const SettingsScreen = () => {
  const { user, updateProfile, goBack } = useApp();

  // Form fields
  const [name, setName] = useState(user ? user.name : '');
  const [email, setEmail] = useState(user ? user.email : '');
  const [phone, setPhone] = useState(user ? user.phone : '');
  const [dob, setDob] = useState(user ? user.dob : '');

  // Preferences Toggles
  const [twoFactor, setTwoFactor] = useState(false);
  const [biometry, setBiometry] = useState(true);
  const [pushNotif, setPushNotif] = useState(true);
  const [emailNotif, setEmailNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(false);

  const [errors, setErrors] = useState({});

  const handleSave = async () => {
    const errs = {};
    if (!name.trim()) errs.name = 'Nome completo é obrigatório.';

    const emailErr = validateEmail(email.trim());
    if (emailErr) errs.email = emailErr;

    const phoneErr = validatePhone(phone);
    if (phoneErr) errs.phone = phoneErr;

    const dobErr = validateDate(dob);
    if (dobErr) errs.dob = dobErr;

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      Alert.alert('Erro ao Salvar', 'Corrija os erros nas informações pessoais.');
      return;
    }

    setErrors({});
    await updateProfile({ name: name.trim(), email: email.trim(), phone, dob });
    Alert.alert('Sucesso', 'Configurações de dados pessoais atualizadas!', [{ text: 'OK', onPress: () => goBack() }]);
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Configurações" showBack />
      <ScrollView contentContainerStyle={[styles.scrollContent, { padding: 16 }]}>
        
        {/* Personal Details Section */}
        <Text style={styles.settingsSectionTitle}>Dados Pessoais</Text>
        <View style={styles.settingsCard}>
          <CustomInput
            label="Nome completo"
            value={name}
            onChangeText={(val) => {
              setName(val);
              if (errors.name) setErrors({ ...errors, name: null });
            }}
            error={errors.name}
            icon="user"
          />

          <CustomInput
            label="E-mail"
            value={email}
            onChangeText={(val) => {
              setEmail(val);
              if (errors.email) setErrors({ ...errors, email: null });
            }}
            error={errors.email}
            keyboardType="email-address"
            icon="mail"
            autoCapitalize="none"
          />

          <CustomInput
            label="Telefone"
            value={phone}
            onChangeText={(val) => {
              setPhone(maskPhone(val));
              if (errors.phone) setErrors({ ...errors, phone: null });
            }}
            error={errors.phone}
            keyboardType="phone-pad"
            icon="phone"
          />

          <CustomInput
            label="Data de nascimento"
            value={dob}
            onChangeText={(val) => {
              setDob(maskDate(val));
              if (errors.dob) setErrors({ ...errors, dob: null });
            }}
            error={errors.dob}
            keyboardType="numeric"
            icon="calendar"
          />

          <CustomButton
            title="Salvar Alterações"
            onPress={handleSave}
            type="primary"
            style={{ marginTop: 8 }}
          />
        </View>

        {/* Security Section */}
        <Text style={styles.settingsSectionTitle}>Segurança</Text>
        <View style={styles.settingsCard}>
          
          <View style={styles.toggleRow}>
            <View style={styles.toggleTextCol}>
              <Text style={styles.toggleTitle}>Autenticação em 2 fatores (2FA)</Text>
              <Text style={styles.toggleDesc}>Aumente a segurança da sua conta GW</Text>
            </View>
            <Switch
              value={twoFactor}
              onValueChange={setTwoFactor}
              trackColor={{ false: '#767577', true: COLORS.primary }}
              thumbColor={twoFactor ? COLORS.accent : '#f4f3f4'}
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleTextCol}>
              <Text style={styles.toggleTitle}>Login por Biometria</Text>
              <Text style={styles.toggleDesc}>Acessar o aplicativo usando FaceID/Impressão Digital</Text>
            </View>
            <Switch
              value={biometry}
              onValueChange={setBiometry}
              trackColor={{ false: '#767577', true: COLORS.primary }}
              thumbColor={biometry ? COLORS.accent : '#f4f3f4'}
            />
          </View>

        </View>

        {/* Notifications Section */}
        <Text style={styles.settingsSectionTitle}>Notificações</Text>
        <View style={[styles.settingsCard, { marginBottom: 32 }]}>
          
          <View style={styles.toggleRow}>
            <View style={styles.toggleTextCol}>
              <Text style={styles.toggleTitle}>Notificações Push</Text>
              <Text style={styles.toggleDesc}>Avisos de novas ofertas e envios de pedidos</Text>
            </View>
            <Switch
              value={pushNotif}
              onValueChange={setPushNotif}
              trackColor={{ false: '#767577', true: COLORS.primary }}
              thumbColor={pushNotif ? COLORS.accent : '#f4f3f4'}
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleTextCol}>
              <Text style={styles.toggleTitle}>E-mails Informativos</Text>
              <Text style={styles.toggleDesc}>Receba cupons e lançamentos semanais no e-mail</Text>
            </View>
            <Switch
              value={emailNotif}
              onValueChange={setEmailNotif}
              trackColor={{ false: '#767577', true: COLORS.primary }}
              thumbColor={emailNotif ? COLORS.accent : '#f4f3f4'}
            />
          </View>

          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={styles.toggleTextCol}>
              <Text style={styles.toggleTitle}>Alertas por SMS</Text>
              <Text style={styles.toggleDesc}>Status crítico de pedidos enviados ao celular</Text>
            </View>
            <Switch
              value={smsNotif}
              onValueChange={setSmsNotif}
              trackColor={{ false: '#767577', true: COLORS.primary }}
              thumbColor={smsNotif ? COLORS.accent : '#f4f3f4'}
            />
          </View>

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
    paddingBottom: 40,
  },

  // User Card (avatar + name)
  userCard: {
    backgroundColor: COLORS.accent,
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  userEmail: {
    fontSize: 13,
    color: COLORS.border,
    marginTop: 4,
  },

  // Points gamification progress card
  pointsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginHorizontal: 16,
    marginTop: -16,
    ...SHADOWS.medium,
  },
  pointsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  levelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  badgeBronze: {
    backgroundColor: '#EFEBE9',
  },
  badgeSilver: {
    backgroundColor: '#ECEFF1',
  },
  badgeGold: {
    backgroundColor: COLORS.primary,
  },
  levelBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  pointsLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primaryDark,
    borderRadius: 4,
  },
  progressDescText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },

  // Menu items list style
  menuContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginHorizontal: 16,
    marginTop: 20,
    overflow: 'hidden',
    ...SHADOWS.small,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 12,
    fontWeight: '600',
  },

  // Favorites layout
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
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
  },

  // Rewards Screen
  rewardTierCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    marginBottom: 20,
    ...SHADOWS.medium,
  },
  tierCardBronze: {
    backgroundColor: '#EFEBE9',
  },
  tierCardSilver: {
    backgroundColor: '#ECEFF1',
  },
  tierCardGold: {
    backgroundColor: COLORS.primary,
  },
  rewardTierTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  rewardTierDesc: {
    fontSize: 13,
    color: COLORS.text,
    opacity: 0.8,
    textAlign: 'center',
    lineHeight: 18,
  },
  sectionHeaderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 12,
  },
  challengeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
    ...SHADOWS.small,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  challengeTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
    paddingRight: 12,
  },
  challengePoints: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
  },
  challengeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  challengeProgressText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  doneBadge: {
    backgroundColor: '#E8F5E9',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  doneBadgeText: {
    fontSize: 10,
    color: COLORS.success,
    fontWeight: 'bold',
  },
  benefitsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    ...SHADOWS.small,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
  },
  benefitText: {
    fontSize: 13,
    color: COLORS.text,
    flex: 1,
  },

  // Achievements Screen
  pointsBalanceCard: {
    backgroundColor: COLORS.accent,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    ...SHADOWS.medium,
  },
  pointsBalanceLabel: {
    fontSize: 11,
    color: COLORS.border,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  pointsBalanceValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 6,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  achievementItem: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    width: '48%',
    padding: 12,
    alignItems: 'center',
    marginBottom: 16,
    ...SHADOWS.small,
  },
  achievementItemLocked: {
    opacity: 0.65,
  },
  achievementIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconCircleUnlocked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.accent,
    borderWidth: 1,
  },
  iconCircleLocked: {
    backgroundColor: '#E5E5EA',
  },
  achievementName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  achievementDesc: {
    fontSize: 10,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginVertical: 4,
  },
  lockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  lockedBadgeText: {
    fontSize: 9,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  unlockedBadge: {
    backgroundColor: '#E8F5E9',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  unlockedBadgeText: {
    fontSize: 9,
    color: COLORS.success,
    fontWeight: 'bold',
  },

  // Reward Redeem Card catalog
  rewardRedeemCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    ...SHADOWS.small,
  },
  rewardRedeemLeft: {
    flex: 1,
    paddingRight: 16,
  },
  rewardRedeemTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  rewardRedeemDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginVertical: 2,
  },
  rewardRedeemCost: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginTop: 4,
  },
  redeemBtn: {
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  redeemBtnDisabled: {
    backgroundColor: COLORS.border,
    borderColor: COLORS.border,
  },
  redeemBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  // Settings
  settingsSectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 10,
  },
  settingsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 16,
    ...SHADOWS.small,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  toggleTextCol: {
    flex: 1,
    paddingRight: 16,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  toggleDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  }
});
