import React, { useState } from 'react';
import { Product } from '../types';
import { X, Heart, Shield, ShoppingCart, MessageCircle, ArrowLeft, Eye, Award, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import BargainSimulator from './BargainSimulator';
import { INITIAL_REVIEWS } from '../data';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, selectedPrice?: number) => void;
  isLiked: boolean;
  onToggleLike: () => void;
}

export default function ProductDetailModal({ product, onClose, onAddToCart, isLiked, onToggleLike }: ProductDetailModalProps) {
  const [showBargain, setShowBargain] = useState<boolean>(false);
  const [discountedPrice, setDiscountedPrice] = useState<number | null>(null);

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

  const handleBargainSuccess = (acceptedPrice: number) => {
    setDiscountedPrice(acceptedPrice);
  };

  const currentPriceToDisplay = discountedPrice || product.price;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.98 }}
        className="bg-brand-beige rounded-xl w-full max-w-4xl max-h-[92vh] overflow-hidden border border-brand-cream flex flex-col md:flex-row shadow-2xl"
      >
        
        {/* Left Side: Product Image (Takes 45% on large screens) */}
        <div className="relative md:w-[45%] h-[320px] md:h-auto bg-stone-50 overflow-hidden">
          <img 
            src={product.image} 
            alt={product.title} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />

          {/* Quick Stats Banner inside image */}
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-brand-dark">
            <span className="text-[10px] uppercase bg-white/95 text-brand-dark px-3 py-1 rounded-full font-bold border border-brand-cream shadow-xs">
              {product.category}
            </span>
            <div className="flex space-x-3 text-[10px] uppercase bg-white/95 px-3 py-1 rounded-full border border-brand-cream shadow-xs">
              <span className="flex items-center space-x-1 font-bold">
                <Eye className="w-3.5 h-3.5 text-brand-brown" />
                <span>{product.views} Vues</span>
              </span>
            </div>
          </div>

          {/* Top overlay toggle like */}
          <button
            onClick={onToggleLike}
            className={`absolute top-4 left-4 p-2.5 rounded-full transition-all ${
              isLiked 
                ? 'bg-white text-red-500 shadow-md border border-brand-cream scale-105' 
                : 'bg-white/60 text-brand-dark hover:bg-white hover:text-red-500 backdrop-blur-md border border-white/20'
            }`}
          >
            <Heart className="w-4 h-4 fill-current stroke-[2.5]" />
          </button>
        </div>

        {/* Right Side: Product Details or Bargain View */}
        <div className="flex-1 p-6 md:p-8 flex flex-col justify-between overflow-y-auto max-h-[500px] md:max-h-[92vh] bg-white dark:bg-[#1e1c18] text-brand-dark dark:text-stone-100">
          
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1 mr-4">
              {showBargain ? (
                <button
                  onClick={() => setShowBargain(false)}
                  className="inline-flex items-center space-x-1.5 text-[10px] uppercase text-brand-brown dark:text-brand-saffron hover:text-brand-brown/80 tracking-wider font-bold mb-2 cursor-pointer bg-brand-brown/5 dark:bg-brand-saffron/5 px-3.5 py-1.5 rounded-full border border-brand-brown/15 dark:border-brand-saffron/15"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Fiche article</span>
                </button>
              ) : (
                <span className="text-[10px] text-brand-brown dark:text-brand-saffron bg-brand-brown/5 dark:bg-brand-saffron/5 border border-brand-cream dark:border-brand-saffron/10 font-bold px-3 py-1.5 rounded-full uppercase tracking-widest">
                  Pépite Rare • {product.size}
                </span>
              )}
            </div>
            
            <button 
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-805/40 text-stone-400 hover:text-brand-dark dark:hover:text-stone-200 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <AnimatePresence mode="wait">
            {showBargain ? (
              <motion.div
                key="bargain"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex-1 font-medium text-brand-dark dark:text-stone-100"
              >
                <BargainSimulator
                  product={product}
                  onAcceptOffer={handleBargainSuccess}
                  onClose={() => setShowBargain(false)}
                />
              </motion.div>
            ) : (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                className="flex-1 space-y-5"
              >
                {/* Title and Prices */}
                <div>
                  <h1 className="text-xl md:text-2.5xl font-serif font-light text-brand-dark dark:text-stone-100 leading-tight">
                    {product.title}
                  </h1>
                  
                  <div className="flex items-center space-x-3 mt-2.5">
                    <span className={`text-2xl font-extrabold uppercase ${discountedPrice ? 'text-green-600 dark:text-emerald-400' : 'text-brand-brown dark:text-brand-saffron'}`}>
                      {currentPriceToDisplay.toLocaleString()} FCFA
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm font-medium text-brand-dark/40 dark:text-stone-500 line-through">
                        {product.originalPrice.toLocaleString()} FCFA
                      </span>
                    )}
                    {discountedPrice && (
                      <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 font-extrabold uppercase tracking-wide px-2.5 py-1 rounded-md border border-emerald-200/50 dark:border-emerald-900/35">
                        Offre acceptée !
                      </span>
                    )}
                  </div>
                </div>

                {/* Technical grids */}
                <div className="grid grid-cols-2 gap-3 bg-brand-beige dark:bg-[#171512] border border-brand-cream dark:border-stone-800/80 p-4 rounded-xl text-xs font-semibold">
                  <div>
                    <span className="text-brand-dark/50 dark:text-stone-400 block mb-0.5 font-bold uppercase tracking-wider text-[9px]">Créateur :</span>
                    <span className="font-extrabold text-brand-dark dark:text-stone-200 text-sm">{product.brand}</span>
                  </div>
                  <div>
                    <span className="text-brand-dark/50 dark:text-stone-400 block mb-0.5 font-bold uppercase tracking-wider text-[9px]">Taille :</span>
                    <span className="font-extrabold text-brand-dark dark:text-stone-200 text-sm">{product.size}</span>
                  </div>
                  <div>
                    <span className="text-brand-dark/50 dark:text-stone-400 block mb-0.5 font-bold uppercase tracking-wider text-[9px]">État :</span>
                    <span className="font-extrabold text-brand-brown dark:text-brand-saffron text-sm flex items-center space-x-1">
                      <Award className="w-3.5 h-3.5 col-brand" />
                      <span>{product.condition}</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-brand-dark/50 dark:text-stone-400 block mb-0.5 font-bold uppercase tracking-wider text-[9px]">Matières :</span>
                    <span className="font-extrabold text-brand-dark dark:text-stone-200 text-sm">{product.fabrics.join(' • ')}</span>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h3 className="text-[10px] font-bold text-brand-dark/50 dark:text-stone-400 uppercase tracking-widest mb-1.5">Description</h3>
                  <p className="text-xs text-brand-dark/80 dark:text-stone-300 leading-relaxed font-medium">
                    {product.description}
                  </p>
                </div>

                {/* Seller Bio Card */}
                <div className="bg-brand-beige dark:bg-[#171512] p-4 rounded-xl border border-brand-cream dark:border-stone-800/85 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img
                      src={product.seller.avatar}
                      alt={product.seller.name}
                      className="w-11 h-11 rounded-full object-cover border border-brand-cream dark:border-stone-800"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-brand-dark dark:text-stone-100 leading-snug flex items-center gap-1.5 flex-wrap">
                        <span>{product.seller.name}</span>
                        {product.seller.verified && (
                          <span className="text-[8px] bg-brand-brown dark:bg-brand-saffron dark:text-neutral-900 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0">Pro</span>
                        )}
                        {isVerifiedByReviews && (
                          <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-blue-50 dark:bg-blue-950/45 text-blue-600 dark:text-blue-400 text-[8px] font-black uppercase rounded tracking-wider border border-blue-100 dark:border-blue-900/40 animate-pulse shrink-0">
                            <Award className="w-2 h-2" />
                            Vendeur Vérifié ✔️
                          </span>
                        )}
                      </h4>
                      <p className="text-[10px] text-brand-dark/50 dark:text-stone-400 font-medium mt-1">Évaluation : ⭐ {product.seller.rating} • {product.seller.listingsCount} ventes</p>
                      <p className="text-[10px] text-brand-brown dark:text-brand-saffron font-bold uppercase tracking-wide mt-0.5">Actif: {product.seller.responseTime}</p>
                    </div>
                  </div>
                  
                  <div className="text-right text-xs">
                    <span className="text-brand-dark/40 dark:text-stone-400 font-bold uppercase text-[9px]">Expédition</span>
                    <p className="font-extrabold text-brand-dark dark:text-stone-200">{product.seller.location}</p>
                  </div>
                </div>

                {/* Security and Sustainable Badge */}
                <div className="flex items-center space-x-2.5 text-[11px] text-brand-dark/70 dark:text-stone-300 bg-stone-50 dark:bg-stone-900/40 p-3 rounded-lg border border-stone-200/60 dark:border-stone-800/60 font-medium">
                  <Shield className="w-4 h-4 text-brand-brown dark:text-brand-saffron shrink-0" />
                  <span><strong>FripAFrik Protect :</strong> Votre argent est conservé en toute sécurité jusqu'à l'expédition de l'article !</span>
                </div>

                <div className="flex items-center space-x-2.5 text-[10.5px] text-amber-900 dark:text-amber-200 bg-amber-50/50 dark:bg-[#2c221a]/55 p-3 rounded-lg border border-amber-200/40 dark:border-stone-800/40 font-medium">
                  <span className="text-sm">💡</span>
                  <span><strong>Transparence des tarifs :</strong> Un frais d'achat de 5% (1/25) est appliqué lors du paiement final pour financer le développement et la sécurité solidaire.</span>
                </div>

                {/* Action buttons */}
                {!product.id.includes('custom') ? (
                  <div className="pt-3 space-y-3">
                    <div className="bg-amber-50 dark:bg-amber-950/20 text-amber-900 dark:text-[#fed7aa] border border-amber-200/60 dark:border-amber-900 p-3.5 rounded-xl flex items-start space-x-2 text-[11px] font-medium leading-relaxed">
                      <span className="text-sm shrink-0">⚠️</span>
                      <div>
                        <strong>Article de démonstration :</strong>
                        <p className="mt-0.5">Cet article est un modèle d'exemple inséré par défaut. L'ajout au panier est bloqué. Pour tester un achat complet, vous pouvez **créer votre propre annonce** (bouton "Vendre") et l'ajouter ensuite au panier !</p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        disabled
                        className="flex-1 bg-stone-200 dark:bg-stone-800 text-stone-400 dark:text-stone-650 py-3.5 rounded-full font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 cursor-not-allowed border border-stone-300 dark:border-stone-700/60"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Ajout Désactivé (Article Fictif)</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-3 pt-3">
                    {/* Bargain button */}
                    {!discountedPrice && (
                      <button
                        onClick={() => setShowBargain(true)}
                        className="flex-1 shopify-glass-btn dark:border-stone-850 dark:bg-stone-900/60 dark:text-stone-100 hover:scale-102 active:scale-95 py-3.5 rounded-full font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 cursor-pointer shadow-2xs"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-brand-brown dark:text-brand-saffron" />
                        <span>Marchander (Négocier)</span>
                      </button>
                    )}

                    {/* Add to cart */}
                    <button
                      onClick={() => onAddToCart(product, currentPriceToDisplay)}
                      className="flex-1 bg-brand-brown dark:bg-brand-saffron dark:text-neutral-950 hover:bg-brand-brown/95 dark:hover:bg-brand-saffron/90 text-white py-3.5 rounded-full font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition shadow-md hover:scale-102 active:scale-95 cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Ajouter au panier</span>
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          
        </div>
      </motion.div>
    </div>
  );
}
