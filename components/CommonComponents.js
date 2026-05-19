import React from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image } from 'react-native';
import { Ionicons, Feather, FontAwesome } from '@expo/vector-icons';
import { COLORS, SHADOWS } from './Theme';
import { useApp } from '../context/AppContext';

// Logo Component
export const GWLogo = ({ size = 60 }) => {
  return (
    <View style={[styles.logoContainer, { width: size, height: size, borderRadius: size / 2 }]}>
      <View style={styles.hangerCircle}>
        <Feather name="shopping-bag" size={size * 0.45} color={COLORS.text} />
      </View>
      <Text style={[styles.logoText, { fontSize: size * 0.25 }]}>GW</Text>
    </View>
  );
};

// Global AppHeader Component displaying the name of the duo (Cintia & Laiane)
export const AppHeader = ({ title, showBack = false, rightElement = null }) => {
  const { goBack } = useApp();

  return (
    <View style={styles.headerContainer}>
      <View style={styles.topRow}>
        {showBack ? (
          <TouchableOpacity onPress={goBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
        ) : (
          <GWLogo size={36} />
        )}
        
        <View style={styles.titleContainer}>
          <Text style={styles.headerTitle}>{title || "GoldenWear"}</Text>
          <Text style={styles.headerSubtitle}>Cintia & Laiane</Text>
        </View>

        <View style={styles.rightContainer}>
          {rightElement}
        </View>
      </View>
      <View style={styles.goldDivider} />
    </View>
  );
};

// Custom Input field with validation error display
export const CustomInput = ({
  label,
  error,
  secureTextEntry,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  maxLength,
  icon,
  ...props
}) => {
  const [isFocused, setIsFocused] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <View style={styles.inputGroup}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <View style={[
        styles.inputWrapper,
        isFocused && styles.inputWrapperFocused,
        error && styles.inputWrapperError
      ]}>
        {icon && <Feather name={icon} size={18} color={error ? COLORS.error : COLORS.textMuted} style={styles.inputIcon} />}
        
        <TextInput
          style={styles.textInput}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          maxLength={maxLength}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />

        {secureTextEntry && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
            <Feather name={showPassword ? "eye-off" : "eye"} size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

// Premium styled Button
export const CustomButton = ({ title, onPress, type = 'primary', icon = null, disabled = false, style }) => {
  const buttonStyle = [
    styles.btn,
    type === 'primary' && styles.btnPrimary,
    type === 'secondary' && styles.btnSecondary,
    type === 'outline' && styles.btnOutline,
    type === 'danger' && styles.btnDanger,
    disabled && styles.btnDisabled,
    style
  ];

  const textStyle = [
    styles.btnText,
    type === 'primary' && styles.btnTextPrimary,
    type === 'secondary' && styles.btnTextSecondary,
    type === 'outline' && styles.btnTextOutline,
    type === 'danger' && styles.btnTextDanger,
    disabled && styles.btnTextDisabled
  ];

  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} style={buttonStyle} activeOpacity={0.8}>
      {icon && <Feather name={icon} size={18} color={type === 'primary' ? COLORS.text : COLORS.surface} style={{ marginRight: 8 }} />}
      <Text style={textStyle}>{title}</Text>
    </TouchableOpacity>
  );
};

// Star Rating Component
export const StarsRating = ({ rating, size = 16, interactive = false, onRatingChange }) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;

  for (let i = 1; i <= 5; i++) {
    let name = "star-o";
    let color = COLORS.textMuted;
    
    if (i <= fullStars) {
      name = "star";
      color = COLORS.primaryDark;
    } else if (i === fullStars + 1 && hasHalf) {
      name = "star-half-o";
      color = COLORS.primaryDark;
    }

    if (interactive) {
      stars.push(
        <TouchableOpacity key={i} onPress={() => onRatingChange && onRatingChange(i)}>
          <FontAwesome name={i <= rating ? "star" : "star-o"} size={size} color={i <= rating ? COLORS.primaryDark : COLORS.textMuted} style={{ marginRight: 4 }} />
        </TouchableOpacity>
      );
    } else {
      stars.push(
        <FontAwesome key={i} name={name} size={size} color={color} style={{ marginRight: 2 }} />
      );
    }
  }

  return (
    <View style={styles.starsRow}>
      {stars}
    </View>
  );
};

// Product Card used in Catalogs
export const ProductCard = ({ product, onPress }) => {
  const { favorites, toggleFavorite } = useApp();
  const isFav = favorites.includes(product.id);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.95}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: product.image }} style={styles.productImage} />
        <TouchableOpacity style={styles.favBadge} onPress={() => toggleFavorite(product.id)}>
          <Ionicons name={isFav ? "heart" : "heart-outline"} size={20} color={isFav ? COLORS.error : COLORS.text} />
        </TouchableOpacity>
      </View>
      <View style={styles.cardDetails}>
        <Text style={styles.productCategory}>{product.category}</Text>
        <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
        <View style={styles.ratingRow}>
          <StarsRating rating={product.rating} size={12} />
          <Text style={styles.reviewsText}>({product.reviewsCount})</Text>
        </View>
        <Text style={styles.productPrice}>R$ {product.price.toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );
};

// Bottom Navigation Bar
export const BottomTabBar = () => {
  const { currentScreen, navigate, cart } = useApp();
  
  const tabs = [
    { name: 'Home', label: 'Início', icon: 'home-outline', activeIcon: 'home' },
    { name: 'Cart', label: 'Carrinho', icon: 'cart-outline', activeIcon: 'cart', badge: cart.length },
    { name: 'Orders', label: 'Pedidos', icon: 'receipt-outline', activeIcon: 'receipt' },
    { name: 'Profile', label: 'Perfil', icon: 'person-outline', activeIcon: 'person' }
  ];

  // We only show the bottom tab bar on main screens
  const showTabsOn = ['Home', 'Cart', 'Orders', 'Profile', 'Search', 'Favorites', 'Rewards', 'Achievements', 'Settings'];
  if (!showTabsOn.includes(currentScreen)) return null;

  return (
    <View style={styles.tabBar}>
      {tabs.map((tab) => {
        const isSelected = currentScreen === tab.name || 
          (tab.name === 'Profile' && ['Favorites', 'Rewards', 'Achievements', 'Settings'].includes(currentScreen)) ||
          (tab.name === 'Orders' && ['Tracking', 'ReviewProduct', 'ReturnExchange'].includes(currentScreen)) ||
          (tab.name === 'Home' && currentScreen === 'Search');

        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.tabItem}
            onPress={() => navigate(tab.name)}
          >
            <View>
              <Ionicons
                name={isSelected ? tab.activeIcon : tab.icon}
                size={22}
                color={isSelected ? COLORS.text : COLORS.textMuted}
              />
              {tab.badge > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{tab.badge}</Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.tabLabel, isSelected && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  // Logo
  logoContainer: {
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    position: 'relative'
  },
  hangerCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontWeight: 'bold',
    color: COLORS.text,
    position: 'absolute',
    bottom: 2,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 2,
    borderRadius: 2
  },

  // Header
  headerContainer: {
    backgroundColor: COLORS.surface,
    paddingTop: 8,
    paddingBottom: 4,
    ...SHADOWS.small,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 56,
  },
  backButton: {
    padding: 4,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: -2,
    fontWeight: '600',
  },
  rightContainer: {
    width: 36,
    alignItems: 'flex-end',
  },
  goldDivider: {
    height: 3,
    backgroundColor: COLORS.primary,
    width: '100%',
  },

  // Input
  inputGroup: {
    marginBottom: 16,
    width: '100%',
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    height: 48,
  },
  inputWrapperFocused: {
    borderColor: COLORS.primaryDark,
    backgroundColor: COLORS.surface,
  },
  inputWrapperError: {
    borderColor: COLORS.error,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    height: '100%',
    color: COLORS.text,
    fontSize: 15,
  },
  eyeIcon: {
    padding: 4,
  },
  errorText: {
    fontSize: 11,
    color: COLORS.error,
    marginTop: 4,
  },

  // Button
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginVertical: 8,
    width: '100%',
  },
  btnPrimary: {
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  btnSecondary: {
    backgroundColor: COLORS.accent,
  },
  btnOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  btnDanger: {
    backgroundColor: COLORS.error,
  },
  btnDisabled: {
    backgroundColor: COLORS.border,
    borderColor: COLORS.border,
  },
  btnText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  btnTextPrimary: {
    color: COLORS.text,
  },
  btnTextSecondary: {
    color: COLORS.surface,
  },
  btnTextOutline: {
    color: COLORS.text,
  },
  btnTextDanger: {
    color: COLORS.surface,
  },
  btnTextDisabled: {
    color: COLORS.textMuted,
  },

  // Star rating
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Product Card
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    width: '48%',
    marginBottom: 16,
    overflow: 'hidden',
    ...SHADOWS.small,
  },
  imageContainer: {
    height: 160,
    backgroundColor: '#F3F4F6',
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  favBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.small,
  },
  cardDetails: {
    padding: 10,
  },
  productCategory: {
    fontSize: 10,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    fontWeight: 'bold',
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginVertical: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  reviewsText: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginLeft: 4,
  },
  productPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
  },

  // Bottom tab bar
  tabBar: {
    flexDirection: 'row',
    height: 60,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingBottom: 4,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    position: 'relative',
    height: '100%',
  },
  tabLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  tabLabelActive: {
    color: COLORS.text,
    fontWeight: 'bold',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    backgroundColor: COLORS.error,
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 9,
    fontWeight: 'bold',
  }
});
