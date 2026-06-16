import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import SellFormModal from './components/SellFormModal';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import SellersBoutique from './components/SellersBoutique';
import AdminPanelModal from './components/AdminPanelModal';
import ProfileScreen from './components/ProfileScreen';
import ProductListScreen from './components/ProductListScreen';
import LandingPage from './components/LandingPage';
import { Product, CartItem, BoutiqueReview, Seller } from './types';
import { INITIAL_PRODUCTS, CATEGORIES, LOCATIONS, SELLERS, INITIAL_REVIEWS } from './data';
import { syncProducts, syncReviews, addProductToFirestore, addReviewToFirestore } from './firebaseService';
import { MapPin, SlidersHorizontal, ArrowUpDown, RefreshCw, Shirt, HelpCircle, Flame, CheckCircle, Info, Sofa, Search, Sparkles, Tag, X, Heart, Layers, Volume2, VolumeX, Home, User, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playMarketSound, setGlobalMute, getGlobalMute } from './utils/audio';

interface Toast {
  id: string;
  text: string;
  type: 'success' | 'info' | 'cart' | 'favorite' | 'rating' | 'bargain';
  image?: string;
}

interface Particle {
  id: string;
  emoji: string;
  x: number;
  y: number;
}

interface CustomDialog {
  title: string;
  message: string;
  confirmText: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  icon?: string;
}

export default function App() {
  // Sound controls State
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('fripafrik_muted');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        setGlobalMute(parsed);
        return parsed;
      }
    } catch (e) {}
    setGlobalMute(false);
    return false;
  });

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const newVal = !prev;
      setGlobalMute(newVal);
      localStorage.setItem('fripafrik_muted', JSON.stringify(newVal));
      if (!newVal) {
        // play small test sound
        setTimeout(() => {
          playMarketSound('pop');
        }, 80);
      }
      return newVal;
    });
  };

  // Toast Notifications State
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (text: string, type: Toast['type'], image?: string) => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, text, type, image }]);
    
    // Play contextual synthesized sounds
    if (type === 'cart') playMarketSound('click');
    else if (type === 'favorite') playMarketSound('favorite');
    else if (type === 'rating') playMarketSound('success');
    else if (type === 'bargain') playMarketSound('money');
    else if (type === 'success') playMarketSound('success');
    else playMarketSound('pop');

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Particle Effects State
  const [particles, setParticles] = useState<Particle[]>([]);

  const triggerParticles = (emoji: string, event?: React.MouseEvent | any) => {
    let startX = window.innerWidth / 2;
    let startY = window.innerHeight / 2;
    
    if (event && event.clientX && event.clientY) {
      startX = event.clientX;
      startY = event.clientY;
    } else if (event && event.target) {
      try {
        const rect = event.target.getBoundingClientRect();
        startX = rect.left + rect.width / 2;
        startY = rect.top + rect.height / 2;
      } catch (err) {}
    }
    
    const newParticles: Particle[] = Array.from({ length: 12 }).map((_, i) => ({
      id: `p-${Date.now()}-${i}-${Math.random()}`,
      emoji,
      x: startX,
      y: startY,
    }));
    
    setParticles((prev) => [...prev, ...newParticles]);
    
    setTimeout(() => {
      setParticles((prev) => prev.filter(p => !newParticles.find(np => np.id === p.id)));
    }, 1000);
  };

  // Custom Confirmation Dialogs State
  const [customDialog, setCustomDialog] = useState<CustomDialog | null>(null);

  const confirmCustom = (
    title: string,
    message: string,
    confirmText: string,
    onConfirm: () => void,
    cancelText = "Annuler",
    onCancel?: () => void,
    icon = "🔔"
  ) => {
    playMarketSound('pop');
    setCustomDialog({
      title,
      message,
      confirmText,
      cancelText,
      onConfirm: () => {
        onConfirm();
        setCustomDialog(null);
        playMarketSound('success');
      },
      onCancel: () => {
        if (onCancel) onCancel();
        setCustomDialog(null);
        playMarketSound('click');
      },
      icon
    });
  };

  // Primary States
  const [sellers, setSellers] = useState<Seller[]>(() => {
    try {
      const saved = localStorage.getItem('fripafrik_sellers');
      if (saved) {
        return JSON.parse(saved) as Seller[];
      }
    } catch (e) {
      console.error('Error parsing sellers from localStorage:', e);
    }
    return SELLERS;
  });

  const [reviews, setReviews] = useState<BoutiqueReview[]>(() => {
    try {
      const saved = localStorage.getItem('fripafrik_reviews');
      if (saved) {
        return JSON.parse(saved) as BoutiqueReview[];
      }
    } catch (e) {
      console.error('Error parsing reviews from localStorage:', e);
    }
    return INITIAL_REVIEWS;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('fripafrik_products');
      if (saved) {
        const parsed = JSON.parse(saved) as Product[];
        const seen = new Set<string>();
        return parsed.filter(item => {
          if (!item || !item.id || seen.has(item.id)) return false;
          seen.add(item.id);
          return true;
        });
      }
    } catch (e) {
      console.error('Error parsing products from localStorage:', e);
    }
    return INITIAL_PRODUCTS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('fripafrik_cart');
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        const seen = new Set<string>();
        return parsed.filter(item => {
          if (!item || !item.product || !item.product.id || seen.has(item.product.id)) return false;
          seen.add(item.product.id);
          return true;
        });
      }
    } catch (e) {
      console.error('Error parsing cart from localStorage:', e);
    }
    return [];
  });

  const [likedProductIds, setLikedProductIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('fripafrik_likes');
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        return Array.from(new Set(parsed.filter(Boolean)));
      }
    } catch (e) {
      console.error('Error parsing likes from localStorage:', e);
    }
    return [];
  });

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tout');
  const [selectedCity, setSelectedCity] = useState('Toutes les villes');
  const [sortBy, setSortBy] = useState<'popularity' | 'priceAsc' | 'priceDesc'>('popularity');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Modal displays state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);

  // User States & Tab controls
  const [currentUser, setCurrentUser] = useState<{ email: string; name: string } | null>(() => {
    const saved = localStorage.getItem('fripafrik_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [bypassLanding, setBypassLanding] = useState<boolean>(() => {
    try {
      const savedUser = localStorage.getItem('fripafrik_user');
      const savedBypass = sessionStorage.getItem('fripafrik_bypass_landing');
      return !!savedUser || !!savedBypass;
    } catch (e) {
      return false;
    }
  });

  const handleBypassLanding = () => {
    try {
      sessionStorage.setItem('fripafrik_bypass_landing', 'true');
    } catch (e) {}
    setBypassLanding(true);
    addToast("Bienvenue en visiteur ! Chinez malin. 🛒", "info");
  };

  const handleSuccessLanding = (user: { email: string; name: string }) => {
    setCurrentUser(user);
    setBypassLanding(true);
    addToast(`Bienvenue sur FripAfrik, ${user.name} ! 🎉`, "success");
  };
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTitleText, setAuthTitleText] = useState("S'inscrire pour commencer");
  const [authSuccessCallback, setAuthSuccessCallback] = useState<(() => void) | null>(null);
  const [activeMainTab, setActiveMainTab] = useState<'market' | 'boutiques'>('market');
  const [activeScreen, setActiveScreen] = useState<'home' | 'profile' | 'products'>('home');

  // Track unread seller notifications for badge display
  const [unreadCount, setUnreadCount] = useState<number>(0);
  
  useEffect(() => {
    const updateCount = () => {
      try {
        if (!currentUser) {
          setUnreadCount(0);
          return;
        }
        const saved = localStorage.getItem('fripafrik_seller_notifications');
        const loaded = saved ? JSON.parse(saved) : [];
        const userNotifs = loaded.filter((n: any) => n.sellerName.toLowerCase() === currentUser.name.toLowerCase());
        const unread = userNotifs.filter((n: any) => !n.read).length;
        setUnreadCount(unread);
      } catch (e) {
        setUnreadCount(0);
      }
    };
    
    updateCount();
    window.addEventListener('fripafrik_notifications_updated', updateCount);
    return () => {
      window.removeEventListener('fripafrik_notifications_updated', updateCount);
    };
  }, [currentUser]);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('fripafrik_theme');
      return saved === 'dark';
    } catch (e) {
      return false;
    }
  });

  const handleToggleTheme = () => {
    setIsDarkMode((prev) => {
      const updated = !prev;
      localStorage.setItem('fripafrik_theme', updated ? 'dark' : 'light');
      addToast(updated ? "Thème Sombre Activé 🌙" : "Thème Clair Activé ☀️", "info");
      return updated;
    });
  };

  const handleTabChange = (tab: 'market' | 'boutiques') => {
    setActiveMainTab(tab);
    setSelectedCategory('Tout');
  };

  const triggerAuthRequired = (titleText: string, onSuccessAction?: () => void) => {
    setAuthTitleText(titleText);
    if (onSuccessAction) {
      setAuthSuccessCallback(() => onSuccessAction);
    } else {
      setAuthSuccessCallback(null);
    }
    setIsAuthModalOpen(true);
  };

  const handleOpenSellModal = () => {
    if (!currentUser) {
      triggerAuthRequired("S'inscrire pour vendre", () => {
        setIsSellModalOpen(true);
      });
    } else {
      setIsSellModalOpen(true);
    }
  };

  const handleLogout = () => {
    confirmCustom(
      "Déconnexion de FripAfrik",
      "Voulez-vous vous déconnecter de votre compte ? Votre panier et vos coups de cœur resteront sauvegardés.",
      "Se déconnecter",
      () => {
        localStorage.removeItem('fripafrik_user');
        try {
          sessionStorage.removeItem('fripafrik_bypass_landing');
        } catch (e) {}
        setCurrentUser(null);
        setBypassLanding(false);
        addToast("À bientôt sur FripAfrik ! 👋", "info");
      },
      "Rester connecté",
      undefined,
      "👋"
    );
  };

  // Real-time Firebase Firestore synchronization
  useEffect(() => {
    const unsubscribeProducts = syncProducts((items) => {
      setProducts(items);
    });

    const unsubscribeReviews = syncReviews((items) => {
      setReviews(items);
    });

    return () => {
      unsubscribeProducts();
      unsubscribeReviews();
    };
  }, []);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('fripafrik_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('fripafrik_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('fripafrik_likes', JSON.stringify(likedProductIds));
  }, [likedProductIds]);

  useEffect(() => {
    localStorage.setItem('fripafrik_sellers', JSON.stringify(sellers));
  }, [sellers]);

  useEffect(() => {
    localStorage.setItem('fripafrik_reviews', JSON.stringify(reviews));
  }, [reviews]);

  const handleRateSeller = (sellerId: string, rating: number, comment: string, userName: string) => {
    const newReview: BoutiqueReview = {
      id: 'rev-' + Date.now(),
      sellerId,
      rating,
      comment: comment.trim(),
      userName: userName.trim() || (currentUser ? currentUser.name : "Visiteur anonyme"),
      createdAt: new Date().toISOString().split('T')[0]
    };

    const updatedReviews = [newReview, ...reviews];
    setReviews(updatedReviews);
    addReviewToFirestore(newReview).catch((err) => {
      console.error("Firestore add review failure:", err);
    });

    // Recalculate average rating
    const sellerReviews = updatedReviews.filter(r => r.sellerId === sellerId);
    const sum = sellerReviews.reduce((acc, r) => acc + r.rating, 0);
    const averageRating = sellerReviews.length > 0 ? Number((sum / sellerReviews.length).toFixed(1)) : rating;

    setSellers(prevSellers => {
      return prevSellers.map(s => {
        if (s.id === sellerId) {
          return {
            ...s,
            rating: averageRating
          };
        }
        return s;
      });
    });

    // Update products list
    setProducts(prevProducts => {
      return prevProducts.map(p => {
        if (p.seller && p.seller.id === sellerId) {
          return {
            ...p,
            seller: {
              ...p.seller,
              rating: averageRating
            }
          };
        }
        return p;
      });
    });

    // Update selectedProduct
    if (selectedProduct && selectedProduct.seller.id === sellerId) {
      setSelectedProduct(prev => prev ? {
        ...prev,
        seller: {
          ...prev.seller,
          rating: averageRating
        }
      } : null);
    }

    // Generate notification for seller rating
    const ratedSeller = sellers.find(s => s.id === sellerId);
    if (ratedSeller) {
      try {
        const notifsSaved = localStorage.getItem('fripafrik_seller_notifications');
        const notifications = notifsSaved ? JSON.parse(notifsSaved) : [];
        const authorName = newReview.userName;
        const starSymbols = '★'.repeat(rating) + '☆'.repeat(5 - rating);
        const notification = {
          id: 'notif-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9),
          sellerName: ratedSeller.name,
          sellerId,
          type: 'review',
          text: `Nouveau retour client ! ${authorName} a laissé une note de ${rating}/5 (${starSymbols}) sur votre boutique : « ${comment.trim() ? comment.trim() : 'Aucun commentaire.'} »`,
          rating,
          createdAt: new Date().toLocaleString('fr-FR'),
          read: false
        };
        notifications.unshift(notification);
        localStorage.setItem('fripafrik_seller_notifications', JSON.stringify(notifications));
        window.dispatchEvent(new Event('fripafrik_notifications_updated'));
      } catch (err) {
        console.error('Error recording review notification:', err);
      }
    }
  };

  // Cart operations
  const handleAddToCart = (product: Product, selectedPrice?: number, event?: React.MouseEvent | any) => {
    if (!product.id.includes('custom')) {
      addToast("⚠️ Cet article est un exemple fictif de démonstration pour illustrer le site et ne peut pas être acheté.", "info");
      return;
    }

    const performAdd = () => {
      const adjustedProduct = selectedPrice 
        ? { ...product, price: selectedPrice }
        : product;

      setCart((prevCart) => {
        const existingIdx = prevCart.findIndex(item => item.product.id === product.id);
        if (existingIdx > -1) {
          const updated = [...prevCart];
          updated[existingIdx] = {
            ...updated[existingIdx],
            quantity: updated[existingIdx].quantity + 1,
            product: adjustedProduct // ensure pricing reflects discount if bargained
          };
          return updated;
        }
        return [...prevCart, { product: adjustedProduct, quantity: 1 }];
      });

      // Notify user with elegant custom toast rather than a freezing alert
      addToast(`"${adjustedProduct.title}" ajouté au panier ! 🧺`, 'cart', adjustedProduct.image);
      triggerParticles('🧺', event);
    };

    if (!currentUser) {
      triggerAuthRequired("S'inscrire avant d'acheter", performAdd);
    } else {
      performAdd();
    }
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter(item => item.product.id !== productId));
    addToast("Article retiré du panier.", "info");
    playMarketSound('pop');
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    setCart((prev) => prev.map(item => 
      item.product.id === productId ? { ...item, quantity } : item
    ));
    playMarketSound('click');
  };

  const handleClearCart = () => {
    setCart([]);
    addToast("Votre panier a été vidé ! 🗑️", "info");
    playMarketSound('pop');
  };

  // Likes/Favorites operations
  const handleToggleLike = (productId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setLikedProductIds((prev) => {
      const isLiked = prev.includes(productId);
      if (isLiked) {
        addToast("Retiré des coups de cœur", "info");
        return prev.filter(id => id !== productId);
      } else {
        addToast("Coup de cœur ajouté ! ❤️", "favorite");
        triggerParticles("❤️", e);
        return [...prev, productId];
      }
    });
  };

  // Add customized listed product
  const handleAddProduct = (newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev]);
    addProductToFirestore(newProduct).catch((err) => {
      console.error("Firestore add product failure:", err);
    });
    addToast("Votre pépite est en ligne sur le marché ! 🚀", "success");
    triggerParticles("✨");
  };

  // Reset demo listing state back to initials
  const handleResetDemoData = () => {
    confirmCustom(
      "Réinitialiser le catalogue ?",
      "Voulez-vous restaurer les articles d'origine ? Vos propres dépôts de fripes seront effacés.",
      "Restaurer d'origine",
      () => {
        setProducts(INITIAL_PRODUCTS);
        setCart([]);
        setLikedProductIds([]);
        localStorage.removeItem('fripafrik_products');
        localStorage.removeItem('fripafrik_cart');
        localStorage.removeItem('fripafrik_likes');
        addToast("Marché restauré aux paramètres d'origine ! 🪞", "success");
        triggerParticles("🔄");
      },
      "Conserver mes fiches",
      undefined,
      "🔄"
    );
  };

  // Filter and sort items selector
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.brand.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'Tout' || product.category === selectedCategory;
    const matchesCity = selectedCity === 'Toutes les villes' || product.location.toLowerCase() === selectedCity.toLowerCase();
    
    const matchesFavorites = !showFavoritesOnly || likedProductIds.includes(product.id);

    return matchesSearch && matchesCategory && matchesCity && matchesFavorites;
  }).sort((a, b) => {
    if (sortBy === 'popularity') return b.views - a.views;
    if (sortBy === 'priceAsc') return a.price - b.price;
    if (sortBy === 'priceDesc') return b.price - a.price;
    return 0;
  });

  if (!bypassLanding) {
    return (
      <>
        <LandingPage onBypass={handleBypassLanding} onSuccess={handleSuccessLanding} isDarkMode={isDarkMode} onToggleTheme={handleToggleTheme} />
        
        {/* Floating Custom Toast Notifications Block */}
        <div className="fixed top-4 right-4 z-[999] flex flex-col gap-3 w-80 max-w-full pointer-events-none">
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: 50, y: -10, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 50, scale: 0.9, transition: { duration: 0.15 } }}
                className="pointer-events-auto bg-white/95 dark:bg-[#1a1713]/95 backdrop-blur-md rounded-xl p-3.5 border border-brand-cream/60 dark:border-stone-850 shadow-2xl flex items-center space-x-3 text-left w-full relative"
              >
                {t.image ? (
                  <img src={t.image} alt="" className="w-10 h-10 object-cover rounded-lg shrink-0 border border-brand-cream/35" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-brand-brown/10 text-brand-brown flex items-center justify-center shrink-0">
                    {t.type === 'cart' ? '🛒' : t.type === 'favorite' ? '❤️' : t.type === 'rating' ? '⭐' : t.type === 'bargain' ? '🤝' : '🔔'}
                  </div>
                )}
                <div className="flex-1 min-w-0 pr-4">
                  <p className="text-[11px] font-black uppercase text-brand-brown tracking-wider">
                    {t.type === 'cart' ? 'Panier' : t.type === 'favorite' ? 'Favori' : t.type === 'rating' ? 'Avis' : t.type === 'bargain' ? 'Offre' : 'Notification'}
                  </p>
                  <p className="text-xs text-brand-dark dark:text-stone-100 font-semibold line-clamp-2 mt-0.5 leading-normal">
                    {t.text}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </>
    );
  }

  return (
     <div className={`min-h-screen transition-colors duration-300 flex flex-col font-sans ${isDarkMode ? 'dark bg-[#12100c] text-stone-100 selection:bg-brand-saffron/20' : 'bg-brand-beige text-brand-dark selection:bg-brand-brown/10'}`}>
      
      {/* Top Banner Code Promo */}
      <div className="bg-brand-brown text-white text-center text-[10px] uppercase tracking-widest py-2.5 font-bold flex items-center justify-center space-x-1.5 px-4 z-40">
        <Flame className="w-3.5 h-3.5 animate-pulse shrink-0 fill-current text-white/90" />
        <span>CYBER FRIPIE • -20% avec le code <strong className="font-extrabold underline decoration-white/40">FRIPAFRIK20</strong></span>
      </div>

      {/* Main Navbar */}
      <Navbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cart.reduce((acc, i) => acc + i.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSellModal={handleOpenSellModal}
        onToggleShowFavorites={() => setShowFavoritesOnly(!showFavoritesOnly)}
        showFavoritesOnly={showFavoritesOnly}
        favoritesCount={likedProductIds.length}
        currentUser={currentUser}
        onOpenAuth={() => triggerAuthRequired("S'inscrire sur FripAfrik")}
        onLogout={handleLogout}
        activeTab={activeMainTab}
        onTabChange={handleTabChange}
        onOpenAdminPanel={() => setIsAdminPanelOpen(true)}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8 pb-24">
        
        <AnimatePresence mode="wait">
          {activeScreen === 'home' && (
            activeMainTab === 'market' ? (
              <motion.div
                key="market-feed"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* 1. COMPACT & ELITE VINTED-STYLE SEARCH BAR & TRUST BAR */}
                <div className="flex flex-col space-y-4">
                  {/* Trust ribbon */}
                  <div className="flex items-center justify-between text-[11px] font-extrabold text-brand-dark/40 dark:text-stone-400 tracking-wider uppercase">
                    <span className="flex items-center space-x-1.5 font-black">
                      <Sparkles className="w-3.5 h-3.5 text-brand-brown dark:text-brand-saffron" />
                      <span>Seconde main de confiance</span>
                    </span>
                    <span className="bg-emerald-50 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300 font-extrabold tracking-wide px-3 py-1 rounded-full border border-emerald-200/50 flex items-center space-x-1">
                      <span>✓ 100% Sécurisé</span>
                    </span>
                  </div>

                  {/* Search Input on page resembling the screenshot exactly */}
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Search className="w-5 h-5 text-stone-400 group-focus-within:text-brand-brown transition" />
                    </div>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Rechercher des articles, marques, vendeurs..."
                      className="w-full bg-stone-100 hover:bg-stone-200/50 dark:bg-[#201d17] dark:hover:bg-[#201d17]/80 border-0 rounded-2xl pl-12 pr-10 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-brown/40 text-brand-dark dark:text-stone-100 font-medium placeholder-stone-500 shadow-xs transition"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-stone-400 hover:text-[#093a20] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* "Communauté FripAfrik" dynamic green card, styled exactly like the green card screenshot */}
                  <div className="bg-[#093a20] dark:bg-[#072a17] text-white rounded-3xl p-5 md:p-6 flex items-center justify-between border border-emerald-950 shadow-md">
                    <div className="space-y-1">
                      <p className="text-[10px] md:text-xs font-semibold tracking-wider text-emerald-300/90 uppercase">Communauté FripAfrik</p>
                      <h3 className="text-xl md:text-2.5xl font-extrabold tracking-tight leading-none">
                        {filteredProducts.length} {selectedCategory !== 'Tout' ? `${selectedCategory.toLowerCase()} s` : 'articles'} en ligne
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-2xl md:text-3.5xl font-extrabold text-white leading-none">0+</p>
                      <p className="text-[8px] md:text-[9.5px] font-black tracking-widest text-emerald-300 uppercase mt-1">Transac. Sécurisées</p>
                    </div>
                  </div>

                  {/* Horizontally Scrollable Categories Row - exactly matches screenshot layout */}
                  <div className="relative">
                    <div className="flex overflow-x-auto scrollbar-none py-1 gap-2 border-b border-stone-200/40 dark:border-stone-800/40 -mx-4 px-4 sm:mx-0 sm:px-0 scroll-smooth">
                      {CATEGORIES.map((cat, idx) => {
                        const isSelected = selectedCategory === cat;
                        let displayName = cat;
                        if (cat === 'Tout') displayName = 'Tout';
                        if (cat === 'Robes & Jupes') displayName = 'Femme';
                        if (cat === 'Chemises & Vestes') displayName = 'Homme';
                        if (cat === 'Pantalons & Shorts') displayName = 'Enfant';
                        if (cat === 'Accessoires & Sacs') displayName = 'Accessoires';
                        if (cat === 'Wax & Pagne') displayName = 'Wax & Pagne';
                        if (cat === 'T-Shirts & Tops') displayName = 'Tops';
                        if (cat === 'Meubles & Déco') displayName = 'Déco & Meubles';

                        return (
                          <button
                            key={cat + '-pills-' + idx}
                            onClick={() => {
                              setSelectedCategory(cat);
                              playMarketSound('click');
                            }}
                            className={`shrink-0 px-5 py-2.5 rounded-full text-xs font-extrabold tracking-wide transition-all cursor-pointer border ${
                              isSelected
                                ? 'bg-[#093a20] dark:bg-brand-saffron text-white dark:text-neutral-900 border-[#093a20] dark:border-brand-saffron shadow-xs'
                                : 'bg-[#f4f2ee]/80 hover:bg-[#f4f2ee] dark:bg-[#1e1c18]/80 dark:hover:bg-[#1e1c18] border-stone-200/50 dark:border-stone-800 text-stone-700 dark:text-stone-300'
                            }`}
                          >
                            {displayName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 2. COMPACT FILTERS & "POUR VOUS" HEADER (The exact 'trier par' reduction requested!) */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-3">
                  <div className="flex items-center space-x-2">
                    <h2 className="text-xl md:text-2xl font-serif font-semibold text-neutral-800 dark:text-stone-100 italic">Pour vous</h2>
                    <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full border border-emerald-200/50">
                      {filteredProducts.length} pièces
                    </span>
                  </div>

                  {/* Compact inline filters section */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
                    {/* TrieurDropdown */}
                    <div className="relative">
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="appearance-none bg-stone-100 hover:bg-stone-200/80 dark:bg-[#201d17] dark:hover:bg-[#201d17]/80 text-stone-700 dark:text-stone-300 pl-4 pr-8 py-2 rounded-full cursor-pointer border border-stone-200/60 dark:border-stone-800 focus:outline-none focus:ring-1 focus:ring-brand-brown/40 text-[10px]"
                      >
                        <option value="popularity">🔥 Populaire</option>
                        <option value="priceAsc">📈 Prix croissant</option>
                        <option value="priceDesc">📉 Prix décroissant</option>
                      </select>
                      <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-stone-500 text-[8px]">
                        ▼
                      </div>
                    </div>

                    {/* VillesDropdown */}
                    <div className="relative">
                      <select
                        value={selectedCity}
                        onChange={(e) => setSelectedCity(e.target.value)}
                        className="appearance-none bg-stone-100 hover:bg-stone-200/80 dark:bg-[#201d17] dark:hover:bg-[#201d17]/80 text-stone-700 dark:text-stone-300 pl-4 pr-8 py-2 rounded-full cursor-pointer border border-stone-200/60 dark:border-stone-800 focus:outline-none focus:ring-1 focus:ring-brand-brown/40 text-[10px]"
                      >
                        {LOCATIONS.map((loc) => (
                          <option key={'compat-loc-' + loc} value={loc}>
                            📍 {loc === 'Toutes les villes' ? 'Partout' : loc}
                          </option>
                        ))}
                      </select>
                      <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-stone-500 text-[8px]">
                        ▼
                      </div>
                    </div>

                    {/* Favorites filters */}
                    <button
                      onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                      className={`px-4 py-2 rounded-full text-[10px] flex items-center space-x-1 border transition-all cursor-pointer ${
                        showFavoritesOnly
                          ? 'bg-rose-500 border-rose-500 text-white font-extrabold shadow-xs'
                          : 'bg-stone-100 hover:bg-stone-200/80 border-stone-200/60 text-stone-700 dark:bg-[#201d17] dark:border-stone-800 dark:text-stone-300'
                      }`}
                    >
                      <Heart className={`w-3 h-3 ${showFavoritesOnly ? 'fill-current' : 'text-rose-500'}`} />
                      <span>Coup de cœur ({likedProductIds.length})</span>
                    </button>

                    {/* Clear button if active */}
                    {(selectedCategory !== 'Tout' || selectedCity !== 'Toutes les villes' || searchQuery || showFavoritesOnly) && (
                      <button
                        onClick={() => {
                          setSelectedCategory('Tout');
                          setSelectedCity('Toutes les villes');
                          setSearchQuery('');
                          setShowFavoritesOnly(false);
                          addToast("Filtres réinitialisés !", "info");
                        }}
                        className="text-[10px] text-brand-brown underline hover:text-black transition uppercase font-black px-2 py-1 cursor-pointer"
                      >
                        Effacer
                      </button>
                    )}
                  </div>
                </div>

                {/* 3. PRODUCT CLOTHING GRID (Immediately reachable on entering) */}
                <section className="space-y-6">
                  {filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {filteredProducts.map((prod) => (
                        <ProductCard
                          key={prod.id}
                          product={prod}
                          onClick={() => setSelectedProduct(prod)}
                          isLiked={likedProductIds.includes(prod.id)}
                          onToggleLike={(e) => handleToggleLike(prod.id, e)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-white/45 border border-brand-cream rounded-2xl flex flex-col items-center max-w-lg mx-auto dark:bg-stone-900/60 dark:border-stone-800">
                      <span className="text-4xl mb-3">👕</span>
                      <h3 className="font-bold uppercase tracking-wider text-brand-dark dark:text-stone-300 text-xs">Aucun habit trouvé</h3>
                      <p className="text-[11px] text-brand-dark/60 dark:text-stone-400 mt-2 max-w-xs px-4 leading-relaxed font-semibold">
                        Aucun vêtement de friperie ne correspond exactement à votre filtre ou à vos mots clés de recherche actuel.
                      </p>
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory('Tout');
                          setSelectedCity('Toutes les villes');
                          setShowFavoritesOnly(false);
                        }}
                        className="mt-4 bg-[#093a20] text-white text-[10px] font-bold uppercase tracking-wider px-5 py-2.5 rounded-full hover:bg-emerald-900 transition shadow-xs cursor-pointer"
                      >
                        Réinitialiser
                      </button>
                    </div>
                  )}
                </section>

                {/* 4. THE EDITORIAL HERO & PRACTICAL GUIDES (Moved to bottom as requested) */}
                <div className="border-t border-stone-200/45 dark:border-stone-800/40 pt-10 space-y-10">
                  
                  {/* Minimized / Compact Guide Pratique Row */}
                  <section id="how-it-works-section" className="bg-[#fbfcfa] dark:bg-[#181613] p-5 md:p-6 rounded-3xl border border-stone-200/85 dark:border-stone-800 text-left space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-stone-200/50 dark:border-stone-800 pb-3">
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-[#093a20] dark:text-brand-saffron">Guide Pratique</span>
                        <h3 className="text-sm font-bold text-neutral-800 dark:text-stone-100">
                          Comment marche FripAfrik ?
                        </h3>
                      </div>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 max-w-md font-medium">
                        Le commerce peer-to-peer de seconde main le plus simple, fluide et sécurisé expressément conçu pour l’Afrique.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Step 1 */}
                      <div className="p-4 bg-white dark:bg-[#1e1c18] border border-stone-100 dark:border-stone-800/80 rounded-2xl space-y-2">
                        <div className="flex items-center space-x-2">
                          <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300 font-mono font-bold text-[10px] flex items-center justify-center">1</span>
                          <h4 className="text-[11px] font-bold uppercase text-neutral-800 dark:text-stone-100 font-display">Dépôt rapide & gratuit</h4>
                        </div>
                        <p className="text-[10.5px] text-stone-500 dark:text-stone-400 leading-normal font-medium">
                          Prenez vos photos au smartphone, fixez vos prix et publiez instantanément sur Dakar, Abidjan et Lomé : 100% gratuit !
                        </p>
                      </div>

                      {/* Step 2 */}
                      <div className="p-4 bg-white dark:bg-[#1e1c18] border border-stone-100 dark:border-stone-800/80 rounded-2xl space-y-2">
                        <div className="flex items-center space-x-2">
                          <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300 font-mono font-bold text-[10px] flex items-center justify-center">2</span>
                          <h4 className="text-[11px] font-bold uppercase text-neutral-800 dark:text-stone-100 font-display">Marchandez en direct</h4>
                        </div>
                        <p className="text-[10.5px] text-stone-500 dark:text-stone-400 leading-normal font-medium">
                          Négociez amicalement le prix de l'article avec le vendeur ou l'un de nos maîtres-fripiers grâce au simulateur d'offres.
                        </p>
                      </div>

                      {/* Step 3 */}
                      <div className="p-4 bg-white dark:bg-[#1e1c18] border border-stone-100 dark:border-stone-800/80 rounded-2xl space-y-2">
                        <div className="flex items-center space-x-2">
                          <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300 font-mono font-bold text-[10px] flex items-center justify-center">3</span>
                          <h4 className="text-[11px] font-bold uppercase text-neutral-800 dark:text-stone-100 font-display">Livraison express</h4>
                        </div>
                        <p className="text-[10.5px] text-stone-500 dark:text-stone-400 leading-normal font-medium">
                          L'expédition s'organise et votre argent est placé en séquestre sécurisé jusqu'à ce que vous validiez la réception.
                        </p>
                      </div>
                    </div>
                  </section>

                  {/* Asymmetrical Editorial Promo Banner */}
                  <div className="relative rounded-3xl overflow-hidden min-h-[280px] md:min-h-[320px] flex items-center bg-stone-100 dark:bg-[#1a1713] border border-stone-200/50 dark:border-stone-850 shadow-xs">
                    <div className="absolute inset-0 z-0">
                      <img 
                        src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop" 
                        alt="African Secondhand Clothing Market Lifestyle"
                        className="w-full h-full object-cover opacity-85 dark:opacity-30"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-stone-50/95 via-stone-50/50 to-transparent dark:from-[#12100c]/95 dark:via-[#12100c]/70 dark:to-[#12100c]/30" />
                    </div>

                    <div className="relative z-10 max-w-sm ml-6 md:ml-12 p-5 md:p-6 bg-white/95 dark:bg-[#1e1c18]/95 backdrop-blur-md rounded-2xl border border-stone-200/60 dark:border-stone-800 shadow-lg text-left space-y-3">
                      <h4 className="text-base font-serif font-black italic text-neutral-850 dark:text-stone-100">
                        Prêt à faire du tri dans vos placards ?
                      </h4>
                      <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed font-semibold">
                        Vendez vos habits, tissus Wax ou déco d'intérieur que vous ne portez plus. Vos gains sont crédités instantanément moins 5% de commission de service FripAfrik !
                      </p>
                      <button
                        onClick={() => {
                          handleOpenSellModal();
                          playMarketSound('click');
                        }}
                        className="bg-[#093a20] hover:bg-emerald-900 text-white dark:bg-brand-saffron dark:text-brand-dark text-[10px] font-black uppercase tracking-widest px-4 py-2.5 rounded-full transition-all cursor-pointer shadow-xs inline-flex"
                      >
                        Vendre sur FripAfrik
                      </button>
                    </div>
                  </div>

                  {/* Popular and Brand Searches Tags (preserves the tags for clicking ease at bottom) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white/60 dark:bg-[#1b1915]/40 border border-stone-200 dark:border-stone-800 p-4 rounded-2xl space-y-2 text-left">
                      <h4 className="text-[10px] uppercase font-black text-stone-400 dark:text-stone-500 tracking-wider">🔥 Suggestions de recherches</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: '👗 Robe Wax', query: 'Wax' },
                          { label: '🧥 Veste Denim Custom', query: 'Denim' },
                          { label: '👜 Sac Artisanat', query: 'Sac' },
                          { label: '🛋️ Rotin Vintage', query: 'Rotin' },
                          { label: '✨ Ankara Original', query: 'Ankara' }
                        ].map((item, idx) => (
                          <button
                            key={'min-pop-tag-' + idx}
                            onClick={() => {
                              setSearchQuery(item.query);
                              playMarketSound('click');
                              addToast(`Suggestion de recherche : ${item.label} 🔎`, "info");
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="bg-stone-100 hover:bg-[#093a20]/10 dark:bg-stone-900/60 text-[10px] py-1 px-3 rounded-full transition cursor-pointer text-stone-700 dark:text-stone-300 font-bold"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white/60 dark:bg-[#1b1915]/40 border border-stone-200 dark:border-stone-800 p-4 rounded-2xl space-y-2 text-left">
                      <h4 className="text-[10px] uppercase font-black text-stone-400 dark:text-stone-500 tracking-wider">🏷️ Marques de Friperie célèbres</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {['Ankara Vintage', 'Gianni Vintage', 'Custom Fripe', 'Retro Master'].map((brand, idx) => (
                          <button
                            key={'min-brand-tag-' + idx}
                            onClick={() => {
                              setSearchQuery(brand);
                              playMarketSound('click');
                              addToast(`Marque : ${brand}`, "info");
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="bg-brand-brown/5 hover:bg-brand-brown/10 border border-brand-brown/10 text-brand-brown dark:border-brand-saffron/10 dark:text-brand-saffron dark:bg-brand-saffron/5 text-[10px] py-1 px-3 rounded-full transition cursor-pointer font-bold"
                          >
                            🏷️ {brand}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              </motion.div>
            ) : (
              <motion.div
                key="boutiques-feed"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
              >
                <SellersBoutique
                  products={products}
                  sellers={sellers}
                  reviews={reviews}
                  currentUser={currentUser}
                  onSelectProduct={(p) => setSelectedProduct(p)}
                  likedProductIds={likedProductIds}
                  onToggleLike={(id, e) => handleToggleLike(id, e)}
                  onRateSeller={handleRateSeller}
                  addToast={addToast}
                />
              </motion.div>
            )
          )}

          {activeScreen === 'profile' && (
            <motion.div
              key="profile-feed"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="w-full"
            >
              <ProfileScreen
                currentUser={currentUser}
                onOpenAuth={() => triggerAuthRequired("S'inscrire sur FripAfrik")}
                onLogout={handleLogout}
                isDarkMode={isDarkMode}
                onToggleTheme={handleToggleTheme}
                products={products}
                onSelectProduct={(p) => setSelectedProduct(p)}
              />
            </motion.div>
          )}

          {activeScreen === 'products' && (
            <motion.div
              key="products-feed"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="w-full"
            >
              <ProductListScreen
                products={products}
                onSelectProduct={(p) => setSelectedProduct(p)}
                likedProductIds={likedProductIds}
                onToggleLike={handleToggleLike}
                isDarkMode={isDarkMode}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* How it works info list */}
        <section className="bg-white/40 rounded-2xl p-6 border border-brand-cream">
          <div className="flex items-center space-x-2 mb-4">
            <Info className="w-5 h-5 text-brand-brown" />
            <h3 className="font-bold text-xs text-brand-dark uppercase tracking-widest">Comment fonctionne FripAfrik ?</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-brand-dark/70 font-medium">
            <div className="space-y-1.5 p-4.5 bg-white rounded-xl border border-brand-cream">
              <span className="text-lg">🕵️‍♀️</span>
              <h4 className="font-extrabold text-brand-dark uppercase tracking-wide">1. Pièces d'exception</h4>
              <p className="leading-relaxed text-brand-dark/80">Explorez des vêtements de seconde main minutieusement inspectés et photographiés par de vrais fripiers d'Afrique.</p>
            </div>
            <div className="space-y-1.5 p-4.5 bg-white rounded-xl border border-brand-cream">
              <span className="text-lg">💬</span>
              <h4 className="font-extrabold text-brand-dark uppercase tracking-wide">2. Négociation en direct</h4>
              <p className="leading-relaxed text-brand-dark/80">Cliquez sur « Marchander » pour négocier amicalement en temps réel avec le vendeur et obtenir le juste prix de l'article.</p>
            </div>
            <div className="space-y-1.5 p-4.5 bg-white rounded-xl border border-brand-cream">
              <span className="text-lg">💸</span>
              <h4 className="font-extrabold text-brand-dark uppercase tracking-wide">3. Paiement Sécurisé</h4>
              <p className="leading-relaxed text-brand-dark/80">Réglez ultra simplement par Wave, MTN ou Orange Money. Votre transaction est bloquée et protégée jusqu'à réception.</p>
            </div>
          </div>
        </section>

      </main>

      {/* Footer segment */}
      <footer className="bg-brand-beige text-brand-dark/60 py-12 border-t border-brand-cream font-sans mt-16 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          
          <div className="space-y-2">
            <h3 className="font-black text-brand-brown text-base uppercase tracking-wider">FripAfrik</h3>
            <p className="max-w-sm text-brand-dark/70 font-medium leading-relaxed">
              La première plateforme moderne de friperie digitale africaine, promouvant l'économie circulaire, l'artisanat éco-responsable et l'autonomie des indépendants de la fripe.
            </p>
          </div>

          <div className="flex flex-wrap gap-8 md:gap-12">
            <div className="space-y-1.5">
              <span className="text-brand-brown font-bold uppercase tracking-wider block mb-1.5">Inspirations</span>
              <a href="#" className="hover:text-brand-brown block transition font-medium">Wax de qualité supérieure</a>
              <a href="#" className="hover:text-brand-brown block transition font-medium">Boubous rétro retravaillés</a>
              <a href="#" className="hover:text-brand-brown block transition font-medium">Bazin brodés vintage</a>
            </div>
            <div className="space-y-1.5">
              <span className="text-brand-brown font-bold uppercase tracking-wider block mb-1.5">Villes Actives</span>
              <span className="block font-medium">Dakar (Sénégal)</span>
              <span className="block font-medium">Abidjan (Côte d'Ivoire)</span>
              <span className="block font-medium">Lomé (Togo)</span>
              <span className="block font-normal italic text-brand-dark/40">Bientôt Douala & Bamako</span>
            </div>
          </div>

        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-8 border-t border-brand-cream text-center text-[10px] text-brand-dark/40 font-medium font-mono">
          © {new Date().getFullYear()} FripAfrik • Tous droits réservés.
        </div>
      </footer>

      {/* MODALS AND OVERLAYS PORTALS */}
      <AnimatePresence>
        
        {/* Product Detail Modal overlay */}
        {selectedProduct && (
          <ProductDetailModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={(product, adjustedPrice) => {
              handleAddToCart(product, adjustedPrice);
              setSelectedProduct(null);
            }}
            isLiked={likedProductIds.includes(selectedProduct.id)}
            onToggleLike={() => handleToggleLike(selectedProduct.id)}
          />
        )}

        {/* Sell listing Modal overlay */}
        {isSellModalOpen && (
          <SellFormModal
            onClose={() => setIsSellModalOpen(false)}
            onAddProduct={(newProduct) => handleAddProduct(newProduct)}
            currentUser={currentUser}
          />
        )}

        {/* Cart Slide Drawer */}
        {isCartOpen && (
          <CartDrawer
            onClose={() => setIsCartOpen(false)}
            cartItems={cart}
            onRemoveFromCart={handleRemoveFromCart}
            onUpdateQuantity={handleUpdateQuantity}
            onClearCart={handleClearCart}
            currentUser={currentUser}
            onTriggerAuth={() => triggerAuthRequired("S'inscrire avant de commander", () => {
              setIsCartOpen(true);
            })}
            addToast={addToast}
          />
        )}

        {/* Auth Registration / Login Overlay Modal */}
        {isAuthModalOpen && (
          <AuthModal
            onClose={() => setIsAuthModalOpen(false)}
            titleText={authTitleText}
            onSuccess={(user) => {
              setCurrentUser(user);
              setIsAuthModalOpen(false);
              // Replay action that triggered sign-up flow
              if (authSuccessCallback) {
                authSuccessCallback();
              }
            }}
          />
        )}

        {/* Exclusive Founder Fee Collection Dashboard Modal */}
        {isAdminPanelOpen && (
          <AdminPanelModal
            currentUser={currentUser}
            onClose={() => setIsAdminPanelOpen(false)}
          />
        )}

      </AnimatePresence>

      {/* Satisfying Toast Notifications Overlay */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none max-w-sm w-full px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 35, scale: 0.9, rotate: -1 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.18 } }}
              className="bg-white text-brand-dark rounded-xl px-4 py-3.5 shadow-2xl border border-brand-cream/80 flex items-center space-x-3 pointer-events-auto backdrop-blur-md"
            >
              {t.image ? (
                <img
                  src={t.image}
                  alt=""
                  className="w-10 h-10 rounded-lg object-cover bg-stone-50 border border-brand-cream shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="text-xl shrink-0">
                  {t.type === 'cart' && '🧺'}
                  {t.type === 'favorite' && '❤️'}
                  {t.type === 'rating' && '⭐'}
                  {t.type === 'bargain' && '🤝'}
                  {t.type === 'success' && '🎉'}
                  {t.type === 'info' && 'ℹ️'}
                </span>
              )}
              <div className="flex-1 min-w-0 text-left">
                <p className="text-[10px] font-black uppercase tracking-wider text-brand-brown leading-none">
                  {t.type === 'cart' && 'Ajouté au panier !'}
                  {t.type === 'favorite' && 'Coup de cœur !'}
                  {t.type === 'rating' && 'Boutique Évaluée !'}
                  {t.type === 'bargain' && 'Négociation scellée !'}
                  {t.type === 'success' && 'Action validée !'}
                  {t.type === 'info' && 'Information'}
                </p>
                <p className="text-xs text-brand-dark/85 font-bold mt-1.5 leading-snug">{t.text}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Cute Interactive Particles (floating emojis on rate/like/deal success) */}
      <AnimatePresence>
        {particles.map((p) => {
          const angle = Math.random() * Math.PI * 2;
          const distance = 45 + Math.random() * 70;
          const destX = Math.cos(angle) * distance;
          const destY = Math.sin(angle) * distance - 80; // drift upward
          return (
            <motion.span
              key={p.id}
              initial={{ opacity: 1, x: p.x - 14, y: p.y - 14, scale: 0.8 }}
              animate={{ opacity: 0, x: p.x + destX, y: p.y + destY, scale: 1.8, rotate: Math.random() * 90 - 45 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              className="fixed z-[10000] text-xl pointer-events-none select-none"
            >
              {p.emoji}
            </motion.span>
          );
        })}
      </AnimatePresence>

      {/* Custom Hand-crafted Dialogue Confirmation Modal */}
      <AnimatePresence>
        {customDialog && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-[99999] font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-brand-beige border-2 border-brand-brown/30 rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl relative"
            >
              <span className="text-4xl block mb-3 animate-bounce">{customDialog.icon}</span>
              <h4 className="text-sm font-black uppercase tracking-wider text-brand-brown">{customDialog.title}</h4>
              <p className="text-xs text-brand-dark/75 font-semibold mt-2.5 leading-relaxed">{customDialog.message}</p>
              
              <div className="mt-6 flex flex-col sm:flex-row gap-2">
                {customDialog.cancelText && (
                  <button
                    onClick={customDialog.onCancel}
                    className="flex-1 bg-white hover:bg-stone-50 hover:border-stone-400 border border-stone-300 text-brand-dark text-xs font-bold uppercase tracking-wider py-2.5 rounded-full transition cursor-pointer"
                  >
                    {customDialog.cancelText}
                  </button>
                )}
                <button
                  onClick={customDialog.onConfirm}
                  className="flex-1 bg-brand-brown hover:bg-brand-brown/95 text-white text-xs font-bold uppercase tracking-wider py-2.5 rounded-full transition cursor-pointer"
                >
                  {customDialog.confirmText}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Bottom Navigation Bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[49] bg-white/90 dark:bg-[#1b1915]/95 backdrop-blur-md border border-brand-cream/40 dark:border-stone-800 rounded-full px-6 py-2.5 flex items-center gap-6 sm:gap-8 shadow-2xl transition-all duration-300">
        <button
          onClick={() => {
            setActiveScreen('home');
            playMarketSound('click');
          }}
          className={`flex flex-col items-center gap-0.5 transition-all ${
            activeScreen === 'home' 
              ? 'text-brand-brown dark:text-brand-saffron scale-105' 
              : 'text-stone-400 hover:text-brand-dark dark:hover:text-stone-200'
          }`}
        >
          <Home className="w-4.5 h-4.5 stroke-[2.5]" />
          <span className="text-[8px] uppercase font-black tracking-widest mt-0.5">Accueil</span>
        </button>

        <button
          onClick={() => {
            setActiveScreen('products');
            playMarketSound('click');
          }}
          className={`flex flex-col items-center gap-0.5 transition-all ${
            activeScreen === 'products' 
              ? 'text-brand-brown dark:text-brand-saffron scale-105' 
              : 'text-stone-400 hover:text-brand-dark dark:hover:text-stone-200'
          }`}
        >
          <BookOpen className="w-4.5 h-4.5 stroke-[2.5]" />
          <span className="text-[8px] uppercase font-black tracking-widest mt-0.5">Pépites</span>
        </button>

        {currentUser ? (
          <button
            onClick={() => {
              setActiveScreen('profile');
              playMarketSound('click');
            }}
            className={`relative flex flex-col items-center gap-0.5 transition-all ${
              activeScreen === 'profile' 
                ? 'text-brand-brown dark:text-brand-saffron scale-105' 
                : 'text-stone-400 hover:text-brand-dark dark:hover:text-stone-200'
            }`}
          >
            <User className="w-4.5 h-4.5 stroke-[2.5]" />
            <span className="text-[8px] uppercase font-black tracking-widest mt-0.5">Ma Boutique</span>
            {unreadCount > 0 && (
              <span className="absolute top-0 right-1 bg-red-500 w-2.5 h-2.5 rounded-full border border-white animate-pulse" />
            )}
          </button>
        ) : (
          <button
            onClick={() => {
              triggerAuthRequired("Créer un compte vendeur", () => {
                setActiveScreen('profile');
              });
              playMarketSound('click');
            }}
            className={`flex flex-col items-center gap-0.5 transition-all text-stone-400 hover:text-brand-dark dark:hover:text-stone-200`}
          >
            <User className="w-4.5 h-4.5 stroke-[2.5]" />
            <span className="text-[8px] uppercase font-black tracking-widest mt-0.5">Connexion</span>
          </button>
        )}

        <button
          onClick={() => {
            setBypassLanding(false);
            playMarketSound('click');
          }}
          className="flex flex-col items-center gap-0.5 transition-all text-stone-400 hover:text-brand-brown dark:hover:text-[#E2C06B]"
          title="Retourner à la page de bienvenue"
        >
          <Sparkles className="w-4.5 h-4.5 text-brand-brown/70 dark:text-brand-saffron/70" />
          <span className="text-[8px] uppercase font-black tracking-widest mt-0.5">Intro</span>
        </button>
      </div>

    </div>
  );
}
