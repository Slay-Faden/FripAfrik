import React from 'react';
import { Product } from '../types';
import { Heart, Eye, Star, ShieldCheck, MapPin, Award } from 'lucide-react';
import { INITIAL_REVIEWS } from '../data';

interface ProductCardProps {
  key?: string;
  product: Product;
  onClick: () => void;
  isLiked: boolean;
  onToggleLike: (e: React.MouseEvent) => void;
}

export default function ProductCard({ product, onClick, isLiked, onToggleLike }: ProductCardProps) {
  // Translate condition styling
  const getConditionStyle = (cond: string) => {
    switch (cond) {
      case 'Neuf avec étiquette': return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30';
      case 'Excellent état': return 'text-teal-600 bg-teal-50 dark:bg-teal-950/40 dark:text-teal-400 border-teal-100 dark:border-teal-900/30';
      case 'Très bon état': return 'text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400 border-amber-100 dark:border-amber-900/30';
      default: return 'text-stone-600 bg-stone-50 dark:bg-stone-800/40 dark:text-stone-300 border-stone-100 dark:border-stone-800/30';
    }
  };

  // Determine if seller has > 5 positive reviews (rating >= 4)
  const isSellerVerifiedByReviews = () => {
    try {
      const saved = localStorage.getItem('fripafrik_reviews');
      const reviewsList = saved ? JSON.parse(saved) : INITIAL_REVIEWS;
      const positiveCount = reviewsList.filter(
        (r: any) => r.sellerId === product.seller.id && r.rating >= 4
      ).length;
      return positiveCount > 5;
    } catch {
      return false;
    }
  };

  const isVerifiedByReviews = isSellerVerifiedByReviews();

  return (
    <div 
      className="group bg-white dark:bg-[#1b1915] rounded-xl overflow-hidden border border-brand-cream/60 dark:border-stone-800/80 hover:shadow-lg dark:hover:shadow-stone-950/50 hover:border-stone-400/80 dark:hover:border-stone-700 transition-all duration-300 flex flex-col cursor-pointer pb-3 text-left animate-fade-in"
      onClick={onClick}
    >
      {/* 1. Seller Header Line (Slick and Peer-to-Peer like Vinted) */}
      <div className="p-3 flex items-center justify-between border-b border-stone-50 dark:border-stone-950/30 bg-stone-50/40 dark:bg-stone-900/10">
        <div className="flex items-center space-x-2 truncate">
          <img 
            src={product.seller.avatar} 
            alt={product.seller.name}
            className="w-5 h-5 rounded-full object-cover border border-stone-200 dark:border-stone-800 shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col truncate">
            <div className="flex items-center gap-1 truncate">
              <span className="text-[10px] text-stone-700 dark:text-stone-300 font-bold hover:underline truncate">
                {product.seller.name}
              </span>
              {isVerifiedByReviews && (
                <span className="flex items-center gap-0.5 px-1 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 text-[7px] font-black uppercase rounded tracking-wider border border-blue-100 dark:border-blue-900/20 shrink-0 animate-pulse">
                  <Award className="w-1.5 h-1.5" />
                  Vérifié
                </span>
              )}
            </div>
            <div className="flex items-center gap-0.5 text-[8px] text-amber-500 font-extrabold">
              <Star className="w-2 h-2 fill-current" />
              <span>{product.seller.rating || "4.8"}</span>
              {product.seller.verified && (
                <ShieldCheck className="w-2.5 h-2.5 text-blue-500 ml-0.5 shrink-0" />
              )}
            </div>
          </div>
        </div>

        {/* Small location code */}
        <span className="text-[8px] bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 font-extrabold uppercase px-1.5 py-0.5 rounded shrink-0">
          {product.location}
        </span>
      </div>

      {/* 2. Product Image Area */}
      <div className="relative overflow-hidden aspect-[3/4] bg-stone-50 dark:bg-stone-900/40">
        <img 
          src={product.image} 
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          referrerPolicy="no-referrer"
        />

        {/* Condition Badge (Overlaid subtly) */}
        <span className={`absolute top-2.5 left-2.5 text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded border shadow-3xs ${getConditionStyle(product.condition)}`}>
          {product.condition}
        </span>

        {/* Original Price / Promo Tag if any */}
        {product.originalPrice && (
          <span className="absolute top-2.5 right-2 text-[8px] font-black text-rose-500 bg-rose-50 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-100 dark:border-rose-900 px-2 py-0.5 rounded shadow-3xs">
            PROMO
          </span>
        )}

        {/* Size Badge overlays on image for instant fashion clarity */}
        <span className="absolute bottom-2.5 right-2 text-[9px] font-black text-stone-800 bg-white/95 dark:text-stone-100 dark:bg-stone-900/95 border border-stone-200/50 dark:border-stone-800 px-2.5 py-0.5 rounded font-mono shadow-3xs">
          TAILLE {product.size}
        </span>

        {/* Demo/Fictional item indicator to satisfy transparency requirements */}
        {!product.id.includes('custom') && (
          <span className="absolute bottom-2.5 left-2 text-[8px] font-extrabold text-[#7c2d12] bg-[#ffedd5] dark:text-[#fed7aa] dark:bg-[#7c2d12]/90 border border-[#fdba74] dark:border-[#9a3412]/60 px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            ARTICLE FICTIF
          </span>
        )}
      </div>

      {/* 3. Vinted-style Meta Data Below Image */}
      <div className="p-3 flex-1 flex flex-col justify-between">
        
        {/* Main Details */}
        <div className="space-y-1">
          {/* Price & Favorite Action Header Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-black text-stone-850 dark:text-stone-100 tracking-tight">
                {product.price.toLocaleString()} FCFA
              </span>
              {product.originalPrice && (
                <span className="text-[10px] text-stone-400 dark:text-stone-500 line-through">
                  {product.originalPrice.toLocaleString()} F
                </span>
              )}
            </div>

            {/* Favorite button toggler with count */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike(e);
              }}
              className={`flex items-center gap-1.5 transition-all duration-200 py-1 px-2.5 rounded-full border text-[10px] font-bold ${
                isLiked 
                  ? 'bg-rose-50/90 text-rose-500 border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/55' 
                  : 'bg-stone-50 hover:bg-stone-100 text-stone-500 dark:bg-stone-900 dark:border-stone-800 dark:text-stone-400 dark:hover:bg-stone-800/80'
              }`}
            >
              <Heart className={`w-3 h-3 ${isLiked ? 'fill-current text-rose-500' : 'text-stone-400 dark:text-stone-500'}`} />
              <span>{isLiked ? (product.likes + 1) : product.likes}</span>
            </button>
          </div>

          {/* Size & Brand on separate line for visual hierarchy */}
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-stone-400 dark:text-stone-500 uppercase tracking-wider font-mono">
            <span>{product.size}</span>
            <span>•</span>
            <span className="text-stone-600 dark:text-stone-400 font-sans hover:underline truncate max-w-[120px]">
              {product.brand}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-[11px] font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wide truncate mt-1">
            {product.title}
          </h3>
          
          {/* Subtle description clip */}
          <p className="text-[10px] text-stone-400 dark:text-stone-400 line-clamp-1 leading-snug">
            {product.description}
          </p>
        </div>

        {/* Views counters */}
        <div className="mt-2.5 pt-2 border-t border-stone-100 dark:border-stone-900/40 flex items-center justify-between text-[9px] text-stone-400 font-mono">
          <span className="flex items-center gap-0.5">
            <Eye className="w-3 h-3" />
            <span>{product.views} vues</span>
          </span>
          <span className="text-stone-300 dark:text-stone-700">|</span>
          <span className="uppercase text-[8px] font-sans font-black tracking-wide text-brand-brown/75 dark:text-brand-saffron/80">
            {product.category}
          </span>
        </div>

      </div>
    </div>
  );
}
