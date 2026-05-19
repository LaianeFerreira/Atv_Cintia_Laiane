import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  FlatList, 
  TextInput, 
  Image, 
  Dimensions, 
  Alert 
} from 'react-native';
import { useApp } from '../context/AppContext';
import { COLORS, SHADOWS } from '../components/Theme';
import { AppHeader, StarsRating, ProductCard, CustomButton } from '../components/CommonComponents';
import { Ionicons, Feather } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// ==========================================
// 1. HOME SCREEN
// ==========================================
export const HomeScreen = () => {
  const { products, navigate } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { name: 'Todas', icon: 'shirt-outline' },
    { name: 'Camisetas', icon: 'shirt-outline' },
    { name: 'Calças', icon: 'cellular-outline' },
    { name: 'Casacos', icon: 'snow-outline' },
    { name: 'Vestidos', icon: 'rose-outline' },
    { name: 'Acessórios', icon: 'watch-outline' }
  ];

  const handleSearchSubmit = () => {
    navigate('Search', { query: searchQuery });
  };

  const handleCategoryPress = (categoryName) => {
    navigate('Search', { category: categoryName === 'Todas' ? '' : categoryName });
  };

  // Featured products (top rated)
  const featured = products.filter(p => p.rating >= 4.7).slice(0, 4);

  return (
    <View style={styles.container}>
      <AppHeader title="GoldenWear Boutique" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Feather name="search" size={18} color={COLORS.textMuted} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar produtos, roupas..."
              placeholderTextColor={COLORS.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearchSubmit}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => navigate('Search', { query: searchQuery })}
          >
            <Feather name="sliders" size={18} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        {/* Categories Horizontal Scroll */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Categorias</Text>
        </View>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.categoriesScroll}
        >
          {categories.map((cat) => (
            <TouchableOpacity 
              key={cat.name} 
              style={styles.categoryPill}
              onPress={() => handleCategoryPress(cat.name)}
            >
              <Ionicons name={cat.icon} size={16} color={COLORS.text} style={{ marginRight: 6 }} />
              <Text style={styles.categoryPillText}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Special Promo Banner */}
        <View style={styles.promoBanner}>
          <View style={styles.promoDetails}>
            <Text style={styles.promoBadge}>OFERTA ESPECIAL</Text>
            <Text style={styles.promoTitle}>Até 50% de Desconto</Text>
            <Text style={styles.promoDesc}>Moda Outono/Inverno selecionada com frete grátis para Clientes Ouro!</Text>
            <TouchableOpacity 
              style={styles.promoBtn}
              onPress={() => navigate('Search', { category: 'Casacos' })}
            >
              <Text style={styles.promoBtnText}>Ver Ofertas</Text>
            </TouchableOpacity>
          </View>
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&auto=format&fit=crop&q=60' }} 
            style={styles.promoImage} 
          />
        </View>

        {/* Featured Products */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Em Destaque</Text>
          <TouchableOpacity onPress={() => navigate('Search', {})}>
            <Text style={styles.seeAllLink}>Ver tudo</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.productsGrid}>
          {featured.map((prod) => (
            <ProductCard 
              key={prod.id} 
              product={prod} 
              onPress={() => navigate('ProductDetail', { productId: prod.id })}
            />
          ))}
        </View>

      </ScrollView>
    </View>
  );
};

// ==========================================
// 2. SEARCH / CATALOG SCREEN
// ==========================================
export const SearchScreen = () => {
  const { products, navigate, screenParams } = useApp();
  const [searchQuery, setSearchQuery] = useState(screenParams.query || '');
  const [selectedCategory, setSelectedCategory] = useState(screenParams.category || '');
  
  // Filters
  const [sortBy, setSortBy] = useState('relevance'); // relevance, priceAsc, priceDesc, rating
  const [minRating, setMinRating] = useState(0); // 0 or 4

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory ? product.category === selectedCategory : true;
    const matchesRating = minRating ? product.rating >= minRating : true;

    return matchesSearch && matchesCategory && matchesRating;
  });

  // Sort
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'priceAsc') return a.price - b.price;
    if (sortBy === 'priceDesc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0; // relevance / standard order
  });

  return (
    <View style={styles.container}>
      <AppHeader title="Explorar" showBack />
      
      {/* Search Header */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Feather name="search" size={18} color={COLORS.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Pesquise roupas, acessórios..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter pills */}
      <View style={styles.filtersWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterPillsContainer}>
          {/* Price sorting pill toggle */}
          <TouchableOpacity 
            style={[styles.filterPill, sortBy.startsWith('price') && styles.filterPillActive]}
            onPress={() => {
              if (sortBy === 'priceAsc') setSortBy('priceDesc');
              else if (sortBy === 'priceDesc') setSortBy('relevance');
              else setSortBy('priceAsc');
            }}
          >
            <Text style={[styles.filterPillText, sortBy.startsWith('price') && styles.filterPillTextActive]}>
              Preço {sortBy === 'priceAsc' ? '▲' : sortBy === 'priceDesc' ? '▼' : ''}
            </Text>
          </TouchableOpacity>

          {/* Rating pill */}
          <TouchableOpacity 
            style={[styles.filterPill, minRating === 4 && styles.filterPillActive]}
            onPress={() => setMinRating(minRating === 4 ? 0 : 4)}
          >
            <Text style={[styles.filterPillText, minRating === 4 && styles.filterPillTextActive]}>
              ★ 4.0+
            </Text>
          </TouchableOpacity>

          {/* Categories Pills */}
          {['Camisetas', 'Calças', 'Casacos', 'Vestidos', 'Acessórios'].map((cat) => (
            <TouchableOpacity 
              key={cat}
              style={[styles.filterPill, selectedCategory === cat && styles.filterPillActive]}
              onPress={() => setSelectedCategory(selectedCategory === cat ? '' : cat)}
            >
              <Text style={[styles.filterPillText, selectedCategory === cat && styles.filterPillTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.resultsCountBar}>
        <Text style={styles.resultsCountText}>{sortedProducts.length} resultados encontrados</Text>
      </View>

      {/* Grid of Results */}
      {sortedProducts.length > 0 ? (
        <FlatList
          data={sortedProducts}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={styles.gridRow}
          renderItem={({ item }) => (
            <ProductCard 
              product={item} 
              onPress={() => navigate('ProductDetail', { productId: item.id })}
            />
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Feather name="alert-circle" size={48} color={COLORS.textMuted} />
          <Text style={styles.emptyTitle}>Nenhum produto encontrado</Text>
          <Text style={styles.emptySubtitle}>Tente buscar por termos diferentes ou remova os filtros ativos.</Text>
        </View>
      )}
    </View>
  );
};

// ==========================================
// 3. PRODUCT DETAIL SCREEN
// ==========================================
export const ProductDetailScreen = () => {
  const { products, navigate, screenParams, addToCart, favorites, toggleFavorite } = useApp();
  const productId = screenParams.productId;
  const product = products.find(p => p.id === productId);

  if (!product) {
    return (
      <View style={styles.container}>
        <AppHeader title="Produto" showBack />
        <View style={styles.emptyContainer}>
          <Text>Produto não encontrado.</Text>
        </View>
      </View>
    );
  }

  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [quantity, setQuantity] = useState(1);
  const isFav = favorites.includes(product.id);

  const handleBuy = () => {
    addToCart(product, quantity, selectedColor, selectedSize);
    Alert.alert(
      'Adicionado ao Carrinho',
      `${quantity}x ${product.name} (${selectedSize} / ${selectedColor}) adicionado ao seu carrinho com sucesso!`,
      [
        { text: 'Ver Carrinho', onPress: () => navigate('Cart') },
        { text: 'Continuar Comprando', style: 'cancel' }
      ]
    );
  };

  const handleQuantity = (amt) => {
    const nextVal = quantity + amt;
    if (nextVal > 0) setQuantity(nextVal);
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Detalhes do Produto" showBack />
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* Large Product Image with Heart */}
        <View style={styles.detailImageContainer}>
          <Image source={{ uri: product.image }} style={styles.detailImage} />
          <TouchableOpacity 
            style={styles.detailFavButton}
            onPress={() => toggleFavorite(product.id)}
          >
            <Ionicons name={isFav ? "heart" : "heart-outline"} size={26} color={isFav ? COLORS.error : COLORS.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.detailContent}>
          <Text style={styles.detailCategory}>{product.category}</Text>
          <Text style={styles.detailTitle}>{product.name}</Text>

          {/* Rating click to navigate to reviews */}
          <TouchableOpacity 
            style={styles.detailRatingRow}
            onPress={() => navigate('Reviews', { productId: product.id })}
          >
            <StarsRating rating={product.rating} size={16} />
            <Text style={styles.detailRatingText}>{product.rating} ({product.reviewsCount} avaliações) &gt;</Text>
          </TouchableOpacity>

          <View style={styles.priceRow}>
            <Text style={styles.detailPrice}>R$ {product.price.toFixed(2)}</Text>
            <Text style={styles.detailInstallments}>ou 12x de R$ {(product.price / 12).toFixed(2)} sem juros</Text>
          </View>

          <Text style={styles.detailDescTitle}>Descrição</Text>
          <Text style={styles.detailDescription}>{product.description}</Text>

          {/* Color Selector */}
          <Text style={styles.optionsTitle}>Cor selecionada</Text>
          <View style={styles.optionsRow}>
            {product.colors.map((c) => (
              <TouchableOpacity
                key={c}
                style={[
                  styles.colorCircle,
                  { backgroundColor: c },
                  selectedColor === c && styles.colorCircleActive
                ]}
                onPress={() => setSelectedColor(c)}
              />
            ))}
          </View>

          {/* Size Selector */}
          <Text style={styles.optionsTitle}>Tamanho selecionado</Text>
          <View style={styles.optionsRow}>
            {product.sizes.map((s) => (
              <TouchableOpacity
                key={s}
                style={[
                  styles.sizeBox,
                  selectedSize === s && styles.sizeBoxActive
                ]}
                onPress={() => setSelectedSize(s)}
              >
                <Text style={[
                  styles.sizeBoxText,
                  selectedSize === s && styles.sizeBoxTextActive
                ]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Quantity Selector */}
          <Text style={styles.optionsTitle}>Quantidade</Text>
          <View style={styles.qtyContainer}>
            <TouchableOpacity style={styles.qtyBtn} onPress={() => handleQuantity(-1)}>
              <Feather name="minus" size={18} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.qtyText}>{quantity}</Text>
            <TouchableOpacity style={styles.qtyBtn} onPress={() => handleQuantity(1)}>
              <Feather name="plus" size={18} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {/* Buy and Add Buttons */}
          <View style={styles.buyBtnRow}>
            <CustomButton
              title="Adicionar à Sacola"
              onPress={handleBuy}
              type="primary"
              style={{ flex: 1, marginRight: 8 }}
            />
            <CustomButton
              title="Comprar Agora"
              onPress={() => {
                addToCart(product, quantity, selectedColor, selectedSize);
                navigate('Cart');
              }}
              type="secondary"
              style={{ flex: 1 }}
            />
          </View>
        </View>

      </ScrollView>
    </View>
  );
};

// ==========================================
// 4. REVIEWS SCREEN
// ==========================================
export const ReviewsScreen = () => {
  const { products, navigate, screenParams } = useApp();
  const productId = screenParams.productId;
  const product = products.find(p => p.id === productId);

  if (!product) return null;

  // Static mock reviews list
  const reviews = [
    { id: '1', name: 'Maria R.', avatar: 'MR', rating: 5, date: '15/05/2026', comment: 'Produto excelente! Chegou antes do prazo e muito bem embalado. Recomendo!' },
    { id: '2', name: 'João P.', avatar: 'JP', rating: 4, date: '12/05/2026', comment: 'Boa qualidade do tecido, mas o caimento ficou levemente apertado nos ombros.' },
    { id: '3', name: 'Cintia F.', avatar: 'CF', rating: 5, date: '08/05/2026', comment: 'A cor dourada/mostarda é linda demais, o tecido de algodão egípcio é super fresco!' },
    { id: '4', name: 'Laiane F.', avatar: 'LF', rating: 5, date: '02/05/2026', comment: 'Excelente costura e acabamento premium. A marca está de parabéns!' }
  ];

  return (
    <View style={styles.container}>
      <AppHeader title={`Avaliações (${product.reviewsCount})`} showBack />
      <ScrollView contentContainerStyle={styles.reviewsScroll}>
        
        {/* Rating Summary Card */}
        <View style={styles.ratingSummaryCard}>
          <View style={styles.ratingNumCol}>
            <Text style={styles.ratingBigNumber}>{product.rating}</Text>
            <StarsRating rating={product.rating} size={18} />
            <Text style={styles.ratingMutedLabel}>nota média</Text>
          </View>
          
          <View style={styles.ratingBarsCol}>
            {[
              { stars: 5, pct: 75 },
              { stars: 4, pct: 15 },
              { stars: 3, pct: 6 },
              { stars: 2, pct: 3 },
              { stars: 1, pct: 1 }
            ].map((bar) => (
              <View key={bar.stars} style={styles.barRow}>
                <Text style={styles.barStarText}>{bar.stars}★</Text>
                <View style={styles.barBackground}>
                  <View style={[styles.barFill, { width: `${bar.pct}%` }]} />
                </View>
                <Text style={styles.barPctText}>{bar.pct}%</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Reviews List */}
        <Text style={styles.reviewsListHeader}>Mais Recentes</Text>
        {reviews.map((rev) => (
          <View key={rev.id} style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
              <View style={styles.reviewAvatar}>
                <Text style={styles.reviewAvatarText}>{rev.avatar}</Text>
              </View>
              <View style={styles.reviewAuthorDetails}>
                <Text style={styles.reviewName}>{rev.name}</Text>
                <View style={styles.ratingRow}>
                  <StarsRating rating={rev.rating} size={12} />
                  <Text style={styles.reviewDate}>{rev.date}</Text>
                </View>
              </View>
            </View>
            <Text style={styles.reviewComment}>{rev.comment}</Text>
          </View>
        ))}

        {/* Write Review Button */}
        <CustomButton
          title="Escrever Avaliação"
          onPress={() => navigate('ReviewProduct', { productId: product.id })}
          type="outline"
          icon="edit"
          style={{ marginTop: 16 }}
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
    paddingBottom: 24,
  },
  // Search bar
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    ...SHADOWS.small,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    color: COLORS.text,
    fontSize: 14,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  // Categories Scroll
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  seeAllLink: {
    fontSize: 13,
    color: COLORS.primaryDark,
    fontWeight: 'bold',
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    ...SHADOWS.small,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },

  // Promo Banner
  promoBanner: {
    backgroundColor: COLORS.accent,
    borderRadius: 16,
    marginHorizontal: 16,
    marginVertical: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  promoDetails: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  promoBadge: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 4,
  },
  promoTitle: {
    color: COLORS.surface,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  promoDesc: {
    color: COLORS.border,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 12,
  },
  promoBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  promoBtnText: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 12,
  },
  promoImage: {
    width: 120,
    height: '100%',
    resizeMode: 'cover',
  },

  // Products Grid
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },

  // Search Results
  filtersWrapper: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 8,
  },
  filterPillsContainer: {
    paddingHorizontal: 16,
  },
  filterPill: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginRight: 8,
    backgroundColor: COLORS.background,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.accent,
  },
  filterPillText: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '600',
  },
  filterPillTextActive: {
    fontWeight: 'bold',
  },
  resultsCountBar: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F3F4F6',
  },
  resultsCountText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  gridRow: {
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

  // Product Details
  detailImageContainer: {
    height: 360,
    backgroundColor: '#F3F4F6',
    position: 'relative',
  },
  detailImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  detailFavButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.medium,
  },
  detailContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    padding: 20,
    paddingBottom: 40,
    ...SHADOWS.medium,
  },
  detailCategory: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  detailTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginVertical: 6,
  },
  detailRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailRatingText: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginLeft: 8,
    fontWeight: '600',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 20,
  },
  detailPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginRight: 8,
  },
  detailInstallments: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  detailDescTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 6,
  },
  detailDescription: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
    marginBottom: 20,
  },
  optionsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 10,
  },
  optionsRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  colorCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: '#CCCCCC',
  },
  colorCircleActive: {
    borderColor: COLORS.text,
    borderWidth: 3,
  },
  sizeBox: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginRight: 12,
    backgroundColor: '#F9FAFB',
  },
  sizeBoxActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.primary,
  },
  sizeBoxText: {
    fontWeight: 'bold',
    color: COLORS.text,
    fontSize: 13,
  },
  sizeBoxTextActive: {
    color: COLORS.text,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  qtyBtn: {
    padding: 10,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontSize: 16,
    fontWeight: 'bold',
    paddingHorizontal: 12,
  },
  buyBtnRow: {
    flexDirection: 'row',
    marginTop: 8,
  },

  // Reviews Screen Styles
  reviewsScroll: {
    padding: 16,
    paddingBottom: 32,
  },
  ratingSummaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.small,
    marginBottom: 24,
  },
  ratingNumCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: COLORS.border,
    paddingRight: 12,
  },
  ratingBigNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  ratingMutedLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  ratingBarsCol: {
    flex: 1.5,
    paddingLeft: 16,
    justifyContent: 'center',
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  barStarText: {
    fontSize: 11,
    color: COLORS.text,
    width: 20,
  },
  barBackground: {
    flex: 1,
    height: 6,
    backgroundColor: '#E5E5EA',
    borderRadius: 3,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: COLORS.primaryDark,
    borderRadius: 3,
  },
  barPctText: {
    fontSize: 10,
    color: COLORS.textMuted,
    width: 28,
    textAlign: 'right',
  },
  reviewsListHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  reviewCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
    ...SHADOWS.small,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewAvatarText: {
    fontWeight: 'bold',
    color: COLORS.text,
    fontSize: 12,
  },
  reviewAuthorDetails: {
    marginLeft: 10,
    flex: 1,
  },
  reviewName: {
    fontWeight: 'bold',
    fontSize: 14,
    color: COLORS.text,
  },
  reviewDate: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginLeft: 8,
  },
  reviewComment: {
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 18,
  }
});
