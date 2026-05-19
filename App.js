import React from 'react';
import { SafeAreaView, StyleSheet, View, StatusBar } from 'react-native';
import { AppProvider, useApp } from './context/AppContext';
import { COLORS } from './components/Theme';
import { BottomTabBar } from './components/CommonComponents';

// Auth Screens
import { 
  LoginScreen, 
  RegisterScreen, 
  RecoverPasswordScreen 
} from './screens/AuthScreens';

// Shop Screens
import { 
  HomeScreen, 
  SearchScreen, 
  ProductDetailScreen, 
  ReviewsScreen 
} from './screens/ShopScreens';

// Cart & Checkout Screens
import { 
  CartScreen, 
  CheckoutAddressScreen, 
  CheckoutPaymentScreen, 
  ConfirmationScreen 
} from './screens/CartScreens';

// Order Screens
import { 
  OrdersScreen, 
  TrackingScreen, 
  ReviewProductScreen, 
  ReturnExchangeScreen 
} from './screens/OrderScreens';

// Profile Screens
import { 
  ProfileScreen, 
  FavoritesScreen, 
  RewardsScreen, 
  AchievementsScreen, 
  SettingsScreen 
} from './screens/ProfileScreens';

const AppContent = () => {
  const { currentScreen } = useApp();

  const renderScreen = () => {
    switch (currentScreen) {
      // Auth Group
      case 'Login':
        return <LoginScreen />;
      case 'Register':
        return <RegisterScreen />;
      case 'RecoverPassword':
        return <RecoverPasswordScreen />;

      // Shop Group
      case 'Home':
        return <HomeScreen />;
      case 'Search':
        return <SearchScreen />;
      case 'ProductDetail':
        return <ProductDetailScreen />;
      case 'Reviews':
        return <ReviewsScreen />;

      // Cart Group
      case 'Cart':
        return <CartScreen />;
      case 'CheckoutAddress':
        return <CheckoutAddressScreen />;
      case 'CheckoutPayment':
        return <CheckoutPaymentScreen />;
      case 'Confirmation':
        return <ConfirmationScreen />;

      // Orders Group
      case 'Orders':
        return <OrdersScreen />;
      case 'Tracking':
        return <TrackingScreen />;
      case 'ReviewProduct':
        return <ReviewProductScreen />;
      case 'ReturnExchange':
        return <ReturnExchangeScreen />;

      // Profile Group
      case 'Profile':
        return <ProfileScreen />;
      case 'Favorites':
        return <FavoritesScreen />;
      case 'Rewards':
        return <RewardsScreen />;
      case 'Achievements':
        return <AchievementsScreen />;
      case 'Settings':
        return <SettingsScreen />;

      default:
        return <HomeScreen />;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <View style={styles.container}>
        {renderScreen()}
      </View>
      <BottomTabBar />
    </SafeAreaView>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
