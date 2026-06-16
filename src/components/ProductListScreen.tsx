import React, { useState } from 'react';
import { Search, MapPin, Grid, Layers, Sparkles, Filter, SlidersHorizontal, ArrowUpDown, Eye, Heart, ShoppingBag, Award } from 'lucide-react';
import { Product } from '../types';
import ProductCard from './ProductCard';
import { INITIAL_REVIEWS } from '../data';

interface ProductListScreenProps {
  products: Product[];
  onSelectProduct: (p: Product) => void;
  likedProductIds: string[];
  onToggleLike: (id: string, e: React.MouseEvent) => void;
  isDarkMode: boolean;
}

export default function ProductListScreen({
  products,
  onSelectProduct,
  likedProductIds,
  onToggleLike,
  isDarkMode,
}: ProductListScreenProps) {
  const [localSearch, setLocalSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tout');
  const [selectedSize, setSelectedSize] = useState('Tout');
  const [sortBy, setSortBy] = useState<'default' | 'priceAsc' | 'priceDesc' | 'popular'>('default');

  // Verify seller by review counts
  const isSellerVerifiedByReviews = (sellerId: string) => {
    try {
      const saved = localStorage.getItem('fripafrik_reviews');
      const reviewsList = saved ? JSON.parse(saved) : INITIAL_REVIEWS;
      const positiveCount = reviewsList.filter(
        (r: any) => r.sellerId === sellerId && r.rating >= 4
      ).length;
      return positiveCount > 5;
    } catch {
      return false;
    }
  };

  // Gather unique sizes from database
  const availableSizes = ['Tout', ...Array.from(new Set(products.map(p => p.size).filter(Boolean)))];

  // Filter products based on selected parameters
  const filtered = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(localSearch.toLowerCase()) || 
                          p.brand.toLowerCase().includes(localSearch.toLowerCase()) ||
                          p.description.toLowerCase().includes(localSearch.toLowerCase());
    const matchesCategory = selectedCategory === 'Tout' || p.category === selectedCategory;
    const matchesSize = selectedSize === 'Tout' || p.size === selectedSize;

    return matchesSearch && matchesCategory && matchesSize;
  }).sort((a, b) => {
    if (sortBy === 'priceAsc') return a.price - b.price;
    if (sortBy === 'priceDesc') return b.price - a.price;
    if (sortBy === 'popular') return b.views - a.views;
    return 0; // default order
  });

  const categories = ['Tout', 'Robes & Jupes', 'Chemises & Vestes', 'Wax & Pagne', 'T-Shirts & Tops', 'Pantalons & Shorts', 'Accessoires & Sacs', 'Meubles & Déco'];

  return (
    <div className={`p-4 md:p-8 rounded-3xl transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-[#1b1915] border border-stone-800 text-stone-100' 
        : 'bg-white border border-brand-cream text-brand-dark'
    }`}>
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-stone-200/50 gap-4 mb-6">
        <div>
          <h2 className="text-xl font-black font-serif uppercase tracking-wide text-brand-brown">
            Catalogue de Fripes & Déco
          </h2>
          <p className="text-[10px] uppercase font-bold text-stone-400 mt-1">
            Parcourez tous les habits disponibles directement en Afrique
          </p>
        </div>
        
        {/* Instant metric */}
        <span className="self-start md:self-auto bg-brand-brown/10 text-brand-brown border border-brand-brown/20 text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest">
          {filtered.length} habits répertoriés
        </span>
      </div>

      {/* Control filters panel */}
      <div className={`p-5 rounded-2xl border mb-8 space-y-4 ${
        isDarkMode ? 'bg-[#22201b] border-stone-800' : 'bg-stone-50 border-stone-100'
      }`}>
        
        <div className="flex items-center space-x-2 text-brand-brown pb-2 border-b border-stone-200/40">
          <SlidersHorizontal className="w-4 h-4" />
          <span className="text-[10px] font-black uppercase tracking-wider">Filtres Rapides & Tris</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Search bar */}
          <div className="space-y-1">
            <label className="text-[9px] font-extrabold uppercase tracking-wide text-stone-400">Rechercher</label>
            <div className="relative">
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Ex: robe, wax..."
                className="w-full bg-white border border-stone-300 rounded-full py-2.5 pl-9 pr-4 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark shadow-3xs"
              />
              <Search className="absolute left-3 top-3 w-3.5 h-3.5 text-stone-400" />
            </div>
          </div>

          {/* Category Selector */}
          <div className="space-y-1">
            <label className="text-[9px] font-extrabold uppercase tracking-wide text-stone-400">Catégorie</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-white border border-stone-300 rounded-full py-2.5 px-3 text-xs font-bold uppercase tracking-wider text-brand-dark/85 shadow-3xs cursor-pointer focus:outline-none focus:ring-1 focus:ring-brand-brown"
            >
              {categories.map((cat, idx) => (
                <option key={cat + '-' + idx} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Size Selector */}
          <div className="space-y-1">
            <label className="text-[9px] font-extrabold uppercase tracking-wide text-stone-400">Taille</label>
            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="w-full bg-white border border-stone-300 rounded-full py-2.5 px-3 text-xs font-bold uppercase tracking-wider text-brand-dark/85 shadow-3xs cursor-pointer focus:outline-none focus:ring-1 focus:ring-brand-brown"
            >
              {availableSizes.map((size, idx) => (
                <option key={size + '-' + idx} value={size}>{size}</option>
              ))}
            </select>
          </div>

          {/* Sorting Option */}
          <div className="space-y-1">
            <label className="text-[9px] font-extrabold uppercase tracking-wide text-stone-400">Trier par</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-white border border-stone-300 rounded-full py-2.5 px-3 text-xs font-bold uppercase tracking-wider text-brand-dark/85 shadow-3xs cursor-pointer focus:outline-none focus:ring-1 focus:ring-brand-brown"
            >
              <option value="default">⭐ Recommandations</option>
              <option value="priceAsc">📈 Prix : moins cher</option>
              <option value="priceDesc">📉 Prix : plus cher</option>
              <option value="popular">🔥 Popularité (Vues)</option>
            </select>
          </div>

        </div>

        {/* Clear filters utility banner */}
        {(localSearch || selectedCategory !== 'Tout' || selectedSize !== 'Tout' || sortBy !== 'default') && (
          <div className="flex justify-end pt-1">
            <button
              onClick={() => {
                setLocalSearch('');
                setSelectedCategory('Tout');
                setSelectedSize('Tout');
                setSortBy('default');
              }}
              className="text-[9px] font-black uppercase tracking-wider text-brand-brown underline hover:text-brand-dark transition cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}

      </div>

      {/* Grid of items */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filtered.map((prod) => (
            <div
              key={prod.id}
              onClick={() => onSelectProduct(prod)}
              className="group bg-white rounded-2xl border border-stone-200/80 overflow-hidden cursor-pointer hover:shadow-xl hover:border-brand-brown/40 transition duration-300 relative flex flex-col justify-between"
            >
              {/* Image Aspect Box */}
              <div className="relative aspect-square bg-stone-50 overflow-hidden">
                <img
                  src={prod.image}
                  alt={prod.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  referrerPolicy="no-referrer"
                />

                {/* Badges Overlay */}
                <div className="absolute top-3 left-3 flex flex-col gap-1 items-start">
                  <span className="bg-brand-brown text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider font-display shadow-xs">
                    {prod.size}
                  </span>
                  {prod.originalPrice && (
                    <span className="bg-green-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider font-display shadow-xs">
                      PROMO
                    </span>
                  )}
                  {!prod.id.includes('custom') && (
                    <span className="flex items-center gap-1 text-[8.5px] font-black text-amber-700 bg-amber-50 dark:text-amber-200 dark:bg-[#7c2d12]/90 border border-[#fdba74] dark:border-[#9a3412]/60 px-2 py-0.5 rounded shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                      ARTICLE FICTIF
                    </span>
                  )}
                </div>

                {/* Favorites buttons */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleLike(prod.id, e);
                  }}
                  className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-300 hover:scale-110 active:scale-95 ${
                    likedProductIds.includes(prod.id)
                      ? 'bg-white text-red-500 shadow-md border border-red-100'
                      : 'bg-white/60 text-brand-dark border border-white/20 hover:bg-white hover:text-red-500'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${likedProductIds.includes(prod.id) ? 'fill-current' : ''}`} />
                </button>
              </div>

              {/* Text metadata info */}
              <div className="p-4 space-y-2 text-left flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[10px] text-stone-400 font-extrabold uppercase">
                    <div className="flex items-center gap-1.5 truncate">
                      <span>{prod.brand}</span>
                      {isSellerVerifiedByReviews(prod.seller.id) && (
                        <span className="flex items-center gap-0.5 px-1 py-0.2 bg-blue-50 dark:bg-blue-950/45 text-blue-600 dark:text-blue-400 text-[7px] font-black rounded border border-blue-100 dark:border-blue-900/40 shrink-0 animate-pulse tracking-wide">
                          <Award className="w-1.5 h-1.5" />
                          Vérifié
                        </span>
                      )}
                    </div>
                    <span className="flex items-center gap-0.5 text-[9px] bg-brand-brown/5 text-brand-brown px-2 py-0.5 rounded shrink-0">
                      <MapPin className="w-2.5 h-2.5" />
                      {prod.location}
                    </span>
                  </div>
                  <h3 className="text-xs font-black text-brand-dark uppercase truncate mt-1">{prod.title}</h3>
                  <p className="text-[10px] text-stone-500 line-clamp-2 mt-1 leading-snug font-medium">
                    {prod.description}
                  </p>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-stone-100 mt-2">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-stone-400 font-extrabold uppercase leading-none">Prix d'or</span>
                    <span className="text-xs font-black text-brand-brown mt-0.5">{prod.price.toLocaleString()} F CFA</span>
                  </div>
                  
                  <span className="shopify-glass-btn rounded-full p-1.5 hover:scale-110 transition">
                    <ShoppingBag className="w-3.5 h-3.5 text-brand-brown" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 max-w-md mx-auto space-y-4">
          <span className="text-5xl">👕</span>
          <h3 className="font-bold text-sm uppercase tracking-wider text-brand-dark">Aucune pépite trouvée</h3>
          <p className="text-xs text-stone-500 leading-relaxed">
            Aucun article ne correspond à vos filtres combinés. Élargissez vos critères ou écrivez un mot-clé plus court pour trouver les meilleurs plans !
          </p>
        </div>
      )}

    </div>
  );
}
