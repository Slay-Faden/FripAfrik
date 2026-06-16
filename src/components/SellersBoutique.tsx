import React, { useState } from 'react';
import { Product, Seller, BoutiqueReview } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Store, Star, CheckCircle, MapPin, ArrowRight, ArrowLeft, Shirt, Eye, Sparkles, MessageSquare, Award, Send, ThumbsUp } from 'lucide-react';
import ProductCard from './ProductCard';

interface SellersBoutiqueProps {
  products: Product[];
  sellers: Seller[];
  reviews: BoutiqueReview[];
  currentUser: { email: string; name: string } | null;
  onSelectProduct: (product: Product) => void;
  likedProductIds: string[];
  onToggleLike: (productId: string, e?: React.MouseEvent) => void;
  onRateSeller: (sellerId: string, rating: number, comment: string, userName: string) => void;
  addToast?: (text: string, type: 'success' | 'info' | 'cart' | 'favorite' | 'rating' | 'bargain') => void;
}

export default function SellersBoutique({
  products,
  sellers,
  reviews,
  currentUser,
  onSelectProduct,
  likedProductIds,
  onToggleLike,
  onRateSeller,
  addToast,
}: SellersBoutiqueProps) {
  const [selectedSellerId, setSelectedSellerId] = useState<string | null>(null);
  const [activeShopTab, setActiveShopTab] = useState<'dressing' | 'reviews'>('dressing');

  // Rating Form States
  const [userRating, setUserRating] = useState<number>(5);
  const [userComment, setUserComment] = useState<string>('');
  const [reviewerName, setReviewerName] = useState<string>('');

  const handleSelectSeller = (id: string | null) => {
    setSelectedSellerId(id);
    setActiveShopTab('dressing');
    // Also reset evaluation form
    setUserRating(5);
    setUserComment('');
    setReviewerName('');
  };

  // Group all products by unique sellers
  const getSellersList = (): Seller[] => {
    const sellerMap = new Map<string, Seller>();
    sellers.forEach(s => sellerMap.set(s.id, s));
    
    products.forEach(p => {
      if (p.seller && !sellerMap.has(p.seller.id)) {
        sellerMap.set(p.seller.id, p.seller);
      }
    });

    return Array.from(sellerMap.values());
  };

  const activeSellers = getSellersList();
  const selectedSeller = activeSellers.find(s => s.id === selectedSellerId);
  const sellerProducts = products.filter(p => p.seller.id === selectedSellerId);
  
  // Find reviews specifically for this seller
  const sellerReviews = reviews.filter(r => r.sellerId === selectedSellerId);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSellerId) return;
    
    // Check constraints
    if (!userComment.trim()) {
      if (addToast) {
        addToast("Veuillez écrire un petit commentaire pour expliquer votre note ! ✍️", "info");
      } else {
        alert("Veuillez écrire un petit commentaire pour expliquer votre note ! ✍️");
      }
      return;
    }

    const defaultName = currentUser ? currentUser.name : (reviewerName.trim() || "Visiteur Anonyme");
    onRateSeller(selectedSellerId, userRating, userComment, defaultName);

    if (addToast) {
      addToast(`Votre note de ${userRating}/5 ★ est publiée ! Merci ! 🥳`, "rating");
    }

    // Reset form states
    setUserComment('');
    setUserRating(5);
    setReviewerName('');
  };

  return (
    <div className="space-y-6 font-sans text-brand-dark">
      <AnimatePresence mode="wait">
        {!selectedSellerId ? (
          // Tab View 1: Directory of all boutiques
          <motion.div
            key="directory"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="text-center md:text-left py-4">
              <h3 className="text-xl font-serif text-brand-brown uppercase tracking-wider font-semibold">
                Les Boutiques FripAfrik 🏬
              </h3>
              <p className="text-xs text-brand-dark/60 mt-1 max-w-xl uppercase font-bold tracking-wider">
                Découvrez et visitez les étals de nos fripiers indépendants certifiés. Marchandez en direct leur collection !
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeSellers.map((seller, idx) => {
                const sellerProdsCount = products.filter(p => p.seller.id === seller.id).length;
                
                return (
                  <motion.div
                    key={seller.id || `seller-${idx}`}
                    whileHover={{ scale: 1.01 }}
                    className="bg-white border border-brand-cream rounded-2xl p-5 shadow-xs flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      {/* Store Header */}
                      <div className="flex items-start space-x-4">
                        <div className="relative">
                          <img
                            src={seller.avatar}
                            alt={seller.name}
                            className="w-14 h-14 rounded-full object-cover border-2 border-brand-cream"
                            referrerPolicy="no-referrer"
                          />
                          {seller.verified && (
                            <span className="absolute -bottom-1 -right-1 bg-brand-brown text-white rounded-full p-0.5 border border-white">
                              <CheckCircle className="w-3 h-3 fill-current text-white fill-brand-brown" />
                            </span>
                          )}
                        </div>
                        <div className="space-y-0.5">
                          <h4 className="font-extrabold text-sm uppercase tracking-wide flex items-center gap-1.5 text-brand-brown">
                            <span>{seller.name}</span>
                          </h4>
                          <p className="flex items-center text-[10px] text-brand-dark/50 font-bold uppercase tracking-wide gap-1">
                            <MapPin className="w-3 h-3 text-brand-brown shrink-0" />
                            <span>{seller.location}</span>
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="inline-flex items-center space-x-1 bg-amber-50 text-brand-brown px-2 py-0.5 rounded text-[10px] font-bold border border-brand-cream">
                              <Star className="w-3 h-3 fill-brand-brown stroke-brand-brown" />
                              <span>{seller.rating.toFixed(1)}</span>
                            </span>
                            <span className="text-[9px] uppercase tracking-wider font-bold text-brand-brown/70">
                              {seller.responseTime}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-brand-dark/70 font-medium leading-relaxed">
                        Boutique d'articles vintage triés et sélectionnés à la main. Tous nos vêtements sont certifiés lavés et repassés.
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-brand-cream/60 flex items-center justify-between">
                      <div className="flex items-center text-xs font-bold text-brand-brown uppercase tracking-wider gap-1.5">
                        <Shirt className="w-4 h-4 shrink-0" />
                        <span>{sellerProdsCount} pépites actives</span>
                      </div>
                      <button
                        onClick={() => handleSelectSeller(seller.id)}
                        className="flex items-center space-x-1.5 shopify-glass-btn px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest cursor-pointer shadow-2xs hover:scale-105 active:scale-95"
                      >
                        <span>Visiter</span>
                        <ArrowRight className="w-3 h-3 text-brand-brown" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          // Tab View 2: Detailed view of a single selected boutique (with 5-star ratings & reviews)
          <motion.div
            key="detail"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Back Button */}
            <button
              onClick={() => handleSelectSeller(null)}
              className="inline-flex items-center space-x-2 text-xs font-black uppercase tracking-widest transition shopify-glass-btn px-5 py-2.5 rounded-full cursor-pointer hover:scale-[1.02] active:scale-95 shadow-3xs"
            >
              <ArrowLeft className="w-4 h-4 text-brand-brown" />
              <span>Retourner aux boutiques</span>
            </button>

            {/* Premium Shop Header Card Layout */}
            {selectedSeller && (
              <div className="bg-white border border-brand-cream rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex flex-col md:flex-row items-center gap-6">
                  <div className="relative">
                    <img
                      src={selectedSeller.avatar}
                      alt={selectedSeller.name}
                      className="w-20 h-20 rounded-full object-cover border-2 border-brand-brown shadow"
                      referrerPolicy="no-referrer"
                    />
                    {selectedSeller.verified && (
                      <span className="absolute bottom-0 right-0 bg-brand-brown text-white rounded-full p-1 border-2 border-white">
                        <CheckCircle className="w-4 h-4 fill-current fill-brand-brown text-white" />
                      </span>
                    )}
                  </div>

                  <div className="text-center md:text-left space-y-2">
                    <div className="flex items-center flex-wrap justify-center md:justify-start gap-2">
                      <h3 className="text-lg font-extrabold font-serif uppercase tracking-wider text-brand-brown">
                        {selectedSeller.name}
                      </h3>
                      <span className="bg-brand-brown/5 text-brand-brown text-[8px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-brand-brown/15">
                        Boutique Éco-responsable
                      </span>
                    </div>

                    <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-xs font-semibold text-brand-dark/60 uppercase tracking-widest">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-brand-brown shrink-0" />
                        <span>{selectedSeller.location}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1.5 font-bold text-brand-brown">
                        <Star className="w-4 h-4 fill-brand-brown stroke-brand-brown" />
                        <span>{selectedSeller.rating.toFixed(1)} / 5</span>
                      </span>
                      <span>•</span>
                      <span>Réponse : {selectedSeller.responseTime}</span>
                    </div>
                  </div>
                </div>

                {/* Shop stats banner */}
                <div className="bg-brand-beige border border-brand-cream rounded-xl p-4 text-center min-w-[150px] space-y-1">
                  <span className="text-2xl">🔥</span>
                  <p className="text-[10px] text-brand-dark/50 uppercase font-black tracking-widest">Pépites Publiées</p>
                  <p className="text-base font-black font-mono text-brand-brown">{sellerProducts.length}</p>
                </div>
              </div>
            )}

            {/* Shop tabs selectors */}
            <div className="flex border-b border-stone-200 gap-4">
              <button
                onClick={() => setActiveShopTab('dressing')}
                className={`py-3 px-2 text-xs font-black uppercase tracking-wider flex items-center space-x-2 border-b-2 transition cursor-pointer ${
                  activeShopTab === 'dressing'
                    ? 'border-brand-brown text-brand-brown'
                    : 'border-transparent text-brand-dark/40 hover:text-brand-dark'
                }`}
              >
                <Shirt className="w-4 h-4" />
                <span>Le Dressing ({sellerProducts.length})</span>
              </button>
              <button
                onClick={() => setActiveShopTab('reviews')}
                className={`py-3 px-2 text-xs font-black uppercase tracking-wider flex items-center space-x-2 border-b-2 transition cursor-pointer ${
                  activeShopTab === 'reviews'
                    ? 'border-brand-brown text-brand-brown'
                    : 'border-transparent text-brand-dark/40 hover:text-brand-dark'
                }`}
              >
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>Avis & Notes ({sellerReviews.length})</span>
              </button>
            </div>

            <AnimatePresence mode="wait">
              {activeShopTab === 'dressing' ? (
                <motion.div
                  key="shop-dressing"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  {sellerProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {sellerProducts.map((prod, idx) => (
                        <ProductCard
                          key={prod.id || `prod-${idx}`}
                          product={prod}
                          onClick={() => onSelectProduct(prod)}
                          isLiked={likedProductIds.includes(prod.id)}
                          onToggleLike={(e) => onToggleLike(prod.id, e)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-white/45 border border-brand-cream rounded-2xl max-w-md mx-auto">
                      <span className="text-4xl">🧺</span>
                      <h4 className="font-bold text-xs uppercase tracking-wider mt-3">Aucun vêtement disponible</h4>
                      <p className="text-[11px] text-brand-dark/60 mt-1 max-w-xs mx-auto px-4">
                        Cette boutique n'a pas d'article affiché en ce moment. Revenez bientôt faire vos achats !
                      </p>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="shop-reviews"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                >
                  {/* Community Reviews Log block */}
                  <div className="lg:col-span-2 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-brand-dark/60">
                      Ce que dit la communauté ({sellerReviews.length})
                    </h4>

                    {sellerReviews.length > 0 ? (
                      <div className="space-y-4">
                        {sellerReviews.map((review) => (
                          <div key={review.id} className="bg-white p-5 rounded-2xl border border-brand-cream shadow-3xs space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <div className="w-8 h-8 rounded-full bg-brand-brown/10 text-brand-brown text-xs font-black uppercase flex items-center justify-center">
                                  {review.userName.slice(0, 2)}
                                </div>
                                <div>
                                  <h5 className="text-xs font-black uppercase tracking-wide text-brand-dark">
                                    {review.userName}
                                  </h5>
                                  <p className="text-[10px] text-brand-dark/40 font-mono font-medium">
                                    Publié le {review.createdAt}
                                  </p>
                                </div>
                              </div>

                              {/* Stars level icons indicator */}
                              <div className="flex items-center space-x-0.5 bg-amber-50 px-2.5 py-1 rounded border border-amber-100">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star
                                    key={s}
                                    className={`w-3.5 h-3.5 ${
                                      s <= review.rating ? 'text-amber-500 fill-amber-500 stroke-amber-500' : 'text-stone-200'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>

                            <p className="text-xs text-brand-dark/80 font-medium leading-relaxed bg-stone-50 p-3 rounded-lg border border-stone-100">
                              "{review.comment}"
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-white/45 border border-brand-cream rounded-2xl">
                        <span className="text-4xl">⭐</span>
                        <h4 className="font-bold text-xs uppercase tracking-wider mt-3">Aucun avis pour l'instant</h4>
                        <p className="text-[11px] text-brand-dark/60 mt-1 max-w-xs mx-auto px-4">
                          Cette boutique n'a pas encore reçu d'évaluation. Soyez la première personne à l'évaluer !
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Rating application Form column */}
                  <div className="bg-white rounded-2xl border border-brand-cream p-5 space-y-4 shadow-3xs self-start">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 text-brand-brown">
                        <MessageSquare className="w-4 h-4" />
                        <h4 className="text-xs font-black uppercase tracking-wider">Notez la boutique</h4>
                      </div>
                      <p className="text-[10px] text-brand-dark/60 font-medium">
                        Votre note est importante et directe pour améliorer la réputation du commerçant.
                      </p>
                    </div>

                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      {/* Name input (only if stranger visitor) */}
                      {!currentUser && (
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-brand-dark/60 uppercase tracking-wider block">
                            Votre nom ou pseudo
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ex: Fatou, Amadou..."
                            value={reviewerName}
                            onChange={(e) => setReviewerName(e.target.value)}
                            className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium shadow-3xs"
                          />
                        </div>
                      )}

                      {/* Stars count button rating */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-brand-dark/60 uppercase tracking-wider block">
                          Sélectionnez votre note (1 à 5 étoiles)
                        </label>
                        <div className="flex items-center space-x-1.5 pt-1">
                          {[1, 2, 3, 4, 5].map((starVal) => {
                            const isFilled = starVal <= userRating;
                            return (
                              <button
                                key={starVal}
                                type="button"
                                onClick={() => setUserRating(starVal)}
                                className="p-1 focus:outline-none transition hover:scale-125 cursor-pointer"
                              >
                                <Star
                                  className={`w-6 h-6 transition-all ${
                                    isFilled 
                                      ? 'text-amber-500 fill-amber-500 stroke-amber-500' 
                                      : 'text-stone-300 hover:text-amber-400'
                                  }`}
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Comment text area description */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-brand-dark/60 uppercase tracking-wider block">
                          Votre avis détaillé
                        </label>
                        <textarea
                          placeholder="Super accueil, livraison très rapide et vêtements nickels !"
                          value={userComment}
                          onChange={(e) => setUserComment(e.target.value)}
                          rows={3}
                          className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium shadow-2xs resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-brand-brown hover:bg-brand-brown/95 text-white py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center justify-center space-x-2 transition shadow-3xs cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5 text-white" />
                        <span>Publier mon avis</span>
                      </button>
                    </form>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
