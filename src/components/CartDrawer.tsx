import React, { useState } from 'react';
import { CartItem } from '../types';
import { X, Trash2, Smartphone, Check, Loader2, Sparkles, Receipt, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CartDrawerProps {
  onClose: () => void;
  cartItems: CartItem[];
  onRemoveFromCart: (productId: string) => void;
  onClearCart: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  currentUser: { email: string; name: string } | null;
  onTriggerAuth: (titleText?: string) => void;
  addToast?: (text: string, type: 'success' | 'info' | 'cart' | 'favorite' | 'rating' | 'bargain') => void;
}

type PaymentMethod = 'wave' | 'mtn' | 'orange' | 'card' | 'tmoney' | 'moov' | 'ecobank' | 'nrl';

export const AFRICAN_COUNTRIES = [
  { code: '+221', name: 'Sénégal', flag: '🇸🇳', placeholder: '77 123 45 67', networks: ['Wave', 'Orange Money', 'Free Money', 'Ecobank Pay'] },
  { code: '+225', name: 'Côte d’Ivoire', flag: '🇨🇮', placeholder: '07 07 12 34 56', networks: ['Wave', 'MTN MoMo', 'Orange Money', 'Moov Money', 'Ecobank Pay'] },
  { code: '+228', name: 'Togo', flag: '🇹🇬', placeholder: '90 12 34 56', networks: ['T-Money', 'Moov Flooz', 'Ecobank Pay', 'NRL Pay'] },
  { code: '+229', name: 'Bénin', flag: '🇧🇯', placeholder: '91 12 34 56', networks: ['MTN MoMo', 'Moov Money', 'Ecobank Pay', 'NRL Pay'] },
  { code: '+223', name: 'Mali', flag: '🇲🇱', placeholder: '70 12 34 56', networks: ['Orange Money', 'MobiCash', 'Moov Money', 'Ecobank Pay'] },
  { code: '+237', name: 'Cameroun', flag: '🇨🇲', placeholder: '677 12 34 56', networks: ['MTN MoMo', 'Orange Money', 'NRL Pay', 'Express Union'] },
  { code: '+226', name: 'Burkina Faso', flag: '🇧🇫', placeholder: '70 12 34 56', networks: ['Orange Money', 'Moov Money', 'Ecobank Pay'] },
  { code: '+227', name: 'Niger', flag: '🇳🇪', placeholder: '90 12 34 56', networks: ['Airtel Money', 'Moov Money', 'Ecobank Pay'] },
  { code: '+224', name: 'Guinée', flag: '🇬🇳', placeholder: '620 12 34 56', networks: ['Orange Money', 'MTN MoMo', 'Ecobank Pay'] },
  { code: '+241', name: 'Gabon', flag: '🇬🇦', placeholder: '06 12 34 56', networks: ['Airtel Money', 'Moov Money', 'BGFIPay'] },
  { code: '+242', name: 'Congo-Brazzaville', flag: '🇨🇬', placeholder: '06 123 45 67', networks: ['MTN MoMo', 'Airtel Money'] },
  { code: '+243', name: 'RDC (Kinshasa)', flag: '🇨🇩', placeholder: '81 123 45 67', networks: ['M-Pesa', 'Orange Money', 'Airtel Money'] },
];

export default function CartDrawer({ 
  onClose, 
  cartItems, 
  onRemoveFromCart, 
  onClearCart, 
  onUpdateQuantity,
  currentUser,
  onTriggerAuth,
  addToast
}: CartDrawerProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('wave');
  const [selectedCountryCode, setSelectedCountryCode] = useState('+221');
  const [phone, setPhone] = useState('');
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'phone' | 'verifying' | 'success'>('cart');
  const [otpCode, setOtpCode] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<number>(0); // discount percent

  const getSubtotal = () => {
    return cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  };

  const getDiscount = () => {
    return Math.round(getSubtotal() * (appliedPromo / 100));
  };

  const getPlatformFee = () => {
    const totalBeforeFees = getSubtotal() - getDiscount();
    return Math.round(totalBeforeFees * 0.05); // 5% matching exactly 1/25 as requested
  };

  const getDeliveryFee = () => {
    return cartItems.length > 0 ? 1500 : 0; // Standard shipping
  };

  const getTotalPrice = () => {
    return getSubtotal() - getDiscount() + getPlatformFee() + getDeliveryFee();
  };

  const recordOrderAndPayout = () => {
    try {
      const ordersSaved = localStorage.getItem('fripafrik_orders');
      const orders = ordersSaved ? JSON.parse(ordersSaved) : [];
      
      const newOrder = {
        id: 'FA-' + (100000 + Math.floor(Math.random() * 900000)),
        date: new Date().toLocaleString('fr-FR'),
        subtotal: getSubtotal(),
        discount: getDiscount(),
        delivery: getDeliveryFee(),
        fee: getPlatformFee(),
        total: getTotalPrice(),
        paymentMethod: selectedMethod.toUpperCase(),
        phone: phone ? `${selectedCountryCode} ${phone}` : 'Carte Bancaire',
        buyerEmail: currentUser?.email || 'Visiteur anonyme',
        buyerName: currentUser?.name || 'Visiteur anonyme',
        items: cartItems.map(item => ({
          productId: item.product.id,
          title: item.product.title,
          price: item.product.price,
          quantity: item.quantity,
          sellerName: item.product.seller.name
        }))
      };
      
      orders.unshift(newOrder);
      localStorage.setItem('fripafrik_orders', JSON.stringify(orders));

      // Generate seller notifications
      try {
        const notifsSaved = localStorage.getItem('fripafrik_seller_notifications');
        const notifications = notifsSaved ? JSON.parse(notifsSaved) : [];
        
        cartItems.forEach(item => {
          const sellerName = item.product.seller.name;
          const buyerDisplayName = currentUser ? currentUser.name : 'Un visiteur';
          const notification = {
            id: 'notif-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9),
            sellerName,
            sellerId: item.product.seller.id,
            type: 'purchase',
            text: `Félicitations ! Votre article "${item.product.title}" vient d'être acheté par ${buyerDisplayName} pour ${(item.product.price * item.quantity).toLocaleString()} F CFA ! 🥳`,
            amount: item.product.price * item.quantity,
            productTitle: item.product.title,
            createdAt: new Date().toLocaleString('fr-FR'),
            read: false
          };
          notifications.unshift(notification);
        });
        
        localStorage.setItem('fripafrik_seller_notifications', JSON.stringify(notifications));
        window.dispatchEvent(new Event('fripafrik_notifications_updated'));
      } catch (err) {
         console.error('Error recording seller notifications:', err);
      }
    } catch (e) {
      console.error('Error saving order transaction:', e);
    }
  };

  const applyCoupon = () => {
    if (promoCode.toUpperCase() === 'FRIPAFRIK20') {
      setAppliedPromo(20);
      if (addToast) {
        addToast('Code Promo FRIPAFRIK20 appliqué ! -20% de réduction 🥳', 'success');
      } else {
        alert('Code Promo FRIPAFRIK20 appliqué ! Vous bénéficiez de 20% de réduction immédiate.');
      }
    } else {
      if (addToast) {
        addToast('Code de réduction invalide ! Astuce : essayez FRIPAFRIK20', 'info');
      } else {
        alert('Code de réduction invalide ! Astuce : essayez FRIPAFRIK20');
      }
    }
  };

  const handleStartCheckout = () => {
    if (cartItems.length === 0) return;
    
    // REQUIRE authentication / registration before buying
    if (!currentUser) {
      onTriggerAuth("S'inscrire avant d'acheter");
      return;
    }

    if (selectedMethod === 'card') {
      setCheckoutStep('verifying');
      setTimeout(() => {
        recordOrderAndPayout();
        setCheckoutStep('success');
      }, 2500);
    } else {
      setCheckoutStep('phone');
    }
  };

  const currentCountry = AFRICAN_COUNTRIES.find(c => c.code === selectedCountryCode) || AFRICAN_COUNTRIES[0];

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) {
      if (addToast) {
        addToast("S'il vous plaît, entrez votre numéro de téléphone. 📲", 'info');
      } else {
        alert('Entrez votre numéro de téléphone s\'il vous plaît.');
      }
      return;
    }
    setCheckoutStep('verifying');
    setTimeout(() => {
      recordOrderAndPayout();
      setCheckoutStep('success');
    }, 3000);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end font-sans">
      {/* Background click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Container */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative w-full max-w-md h-full bg-brand-beige border-l border-brand-cream shadow-2xl flex flex-col z-10 text-brand-dark"
      >
        {/* Header */}
        <div className="p-6 border-b border-brand-cream bg-brand-beige flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-brand-brown text-base uppercase tracking-wider">Mon Panier</span>
            <span className="bg-brand-brown text-white text-[10px] uppercase font-bold px-3 py-1 rounded-full">
              {cartItems.reduce((acc, i) => acc + i.quantity, 0)} articles
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-stone-200 text-stone-400 hover:text-brand-dark transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content switch */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {checkoutStep === 'cart' && (
              <motion.div
                key="cart-step"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col h-full justify-between"
              >
                {/* Cart list */}
                {cartItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <span className="text-5xl mb-4">🧺</span>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-brand-dark">Votre panier est vide</h3>
                    <p className="text-xs text-brand-dark/60 max-w-xs mt-2">Vous n'avez pas encore séléctionné d'articles. Allez sur le marché découvrir d'incroyables fripes !</p>
                    <button
                      onClick={onClose}
                      className="mt-6 bg-brand-brown text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-full hover:bg-brand-brown/90 transition"
                    >
                      Retourner au Marché
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cartItems.map((item) => (
                      <div
                        key={item.product.id}
                        className="flex items-center space-x-3 p-3 bg-white border border-brand-cream rounded-xl"
                      >
                        <img
                          src={item.product.image}
                          alt={item.product.title}
                          className="w-16 h-16 rounded-lg object-cover bg-stone-50"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-brand-dark truncate">
                            {item.product.title}
                          </h4>
                          <p className="text-[10px] text-brand-dark/50 font-bold uppercase tracking-wider mb-1">Taille : {item.product.size} • Ville : {item.product.location}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-brand-brown">
                              {item.product.price.toLocaleString()} FCFA
                            </span>
                            
                            {/* Quantity buttons */}
                            <div className="flex items-center space-x-1.5 border border-stone-200 rounded px-2 py-0.5 bg-stone-50/40">
                              <button
                                onClick={() => onUpdateQuantity(item.product.id, Math.max(1, item.quantity - 1))}
                                className="text-xs font-bold px-1 hover:text-brand-brown text-gray-500"
                              >
                                -
                              </button>
                              <span className="text-xs font-bold text-brand-dark">{item.quantity}</span>
                              <button
                                onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                                className="text-xs font-bold px-1 hover:text-brand-brown text-gray-500"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Delete button */}
                        <button
                          onClick={() => onRemoveFromCart(item.product.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Coupons and totals */}
                {cartItems.length > 0 && (
                  <div className="mt-6 pt-5 border-t border-brand-cream space-y-4">
                    {/* Promo Box */}
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        placeholder="Code Promo (ex: FRIPAFRIK20)"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="flex-1 bg-white/60 border border-stone-300 text-xs rounded-full px-4 py-2 focus:outline-none focus:ring-1 focus:ring-brand-brown font-semibold uppercase placeholder-gray-400 text-brand-dark"
                      />
                      <button
                        onClick={applyCoupon}
                        className="shopify-glass-btn text-[10px] uppercase tracking-wider font-black px-4 rounded-full transition hover:scale-105 active:scale-95 shadow-3xs"
                      >
                        Appliquer
                      </button>
                    </div>

                    {/* Summary list */}
                    <div className="space-y-2 text-xs text-brand-dark/70 font-semibold uppercase tracking-wider">
                      <div className="flex justify-between">
                        <span className="text-brand-dark/50 text-[10px]">Sous-total articles</span>
                        <span className="text-brand-dark">{getSubtotal().toLocaleString()} FCFA</span>
                      </div>
                      {appliedPromo > 0 && (
                        <div className="flex justify-between text-green-700">
                          <span className="text-[10px]">Remise ({appliedPromo}%)</span>
                          <span>-{getDiscount().toLocaleString()} FCFA</span>
                        </div>
                      )}
                      <div className="flex justify-between text-amber-800">
                        <span className="text-[10px] font-bold">Frais de service (5%)</span>
                        <span className="font-extrabold">{getPlatformFee().toLocaleString()} FCFA</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-brand-dark/50 text-[10px]">Frais de livraison</span>
                        <span className="text-brand-dark">{getDeliveryFee().toLocaleString()} FCFA</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-brand-dark pt-2 border-t border-dashed border-brand-cream">
                        <span>Total à payer</span>
                        <span className="text-base text-brand-brown font-black">{getTotalPrice().toLocaleString()} FCFA</span>
                      </div>
                      <div className="bg-amber-50 border border-amber-250/50 rounded-lg p-2.5 normal-case font-medium text-[9.5px] text-stone-600 leading-normal">
                        💁‍♀️ <strong>Frais de service de 5% (1/25) :</strong> Reversés sur le compte de la plateforme pour garantir la sécurité anti-fraude, la garantie de remboursement et la maintenance FripAfrik.
                      </div>
                    </div>

                    {/* Payment channels Selector */}
                    <div className="space-y-2">
                      <span className="text-[9px] font-bold text-brand-dark/40 uppercase tracking-widest block">Mode de paiement d'Afrique</span>
                      <div className="grid grid-cols-4 gap-2">
                        {/* Wave */}
                        <div
                          onClick={() => setSelectedMethod('wave')}
                          className={`cursor-pointer rounded-xl p-2.5 flex flex-col items-center justify-center border text-center transition ${
                            selectedMethod === 'wave'
                              ? 'border-blue-500 bg-blue-50 text-blue-700'
                              : 'border-brand-cream bg-white/50 hover:border-stone-450 text-brand-dark/70'
                          }`}
                          title="Wave Mobile Money"
                        >
                          <span className="font-sans font-black text-xs leading-none text-sky-600">Wave</span>
                          <span className="text-[7px] font-bold mt-1">0% Frais</span>
                        </div>

                        {/* MTN Momo */}
                        <div
                          onClick={() => setSelectedMethod('mtn')}
                          className={`cursor-pointer rounded-xl p-2.5 flex flex-col items-center justify-center border text-center transition ${
                            selectedMethod === 'mtn'
                              ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                              : 'border-brand-cream bg-white/50 hover:border-stone-450 text-brand-dark/70'
                          }`}
                          title="MTN Mobile Money"
                        >
                          <span className="font-sans font-black text-xs leading-none text-yellow-600">MTN MoMo</span>
                          <span className="text-[7px] font-bold mt-1">0% Frais</span>
                        </div>

                        {/* Orange Money */}
                        <div
                          onClick={() => setSelectedMethod('orange')}
                          className={`cursor-pointer rounded-xl p-2.5 flex flex-col items-center justify-center border text-center transition ${
                            selectedMethod === 'orange'
                              ? 'border-orange-500 bg-orange-50 text-orange-700'
                              : 'border-brand-cream bg-white/50 hover:border-stone-450 text-brand-dark/70'
                          }`}
                          title="Orange Money"
                        >
                          <span className="font-sans font-black text-xs leading-none text-orange-600">Orange</span>
                          <span className="text-[7px] font-bold mt-1">0% Frais</span>
                        </div>

                        {/* T-Money */}
                        <div
                          onClick={() => setSelectedMethod('tmoney')}
                          className={`cursor-pointer rounded-xl p-2.5 flex flex-col items-center justify-center border text-center transition ${
                            selectedMethod === 'tmoney'
                              ? 'border-red-500 bg-red-400/5 text-red-700'
                              : 'border-brand-cream bg-white/50 hover:border-stone-450 text-brand-dark/70'
                          }`}
                          title="T-Money (Togo)"
                        >
                          <span className="font-sans font-black text-xs leading-none text-red-650">T-Money</span>
                          <span className="text-[7px] font-bold mt-1">0% Frais</span>
                        </div>

                        {/* Moov Money */}
                        <div
                          onClick={() => setSelectedMethod('moov')}
                          className={`cursor-pointer rounded-xl p-2.5 flex flex-col items-center justify-center border text-center transition ${
                            selectedMethod === 'moov'
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                              : 'border-brand-cream bg-white/50 hover:border-stone-450 text-brand-dark/70'
                          }`}
                          title="Moov Flooz / Money"
                        >
                          <span className="font-sans font-black text-xs leading-none text-emerald-600">Moov</span>
                          <span className="text-[7px] font-bold mt-1">0% Frais</span>
                        </div>

                        {/* Ecobank */}
                        <div
                          onClick={() => setSelectedMethod('ecobank')}
                          className={`cursor-pointer rounded-xl p-2.5 flex flex-col items-center justify-center border text-center transition ${
                            selectedMethod === 'ecobank'
                              ? 'border-blue-800 bg-blue-50/70 text-blue-900'
                              : 'border-brand-cream bg-white/50 hover:border-stone-450 text-brand-dark/70'
                          }`}
                          title="Ecobank Mobile Pay"
                        >
                          <span className="font-sans font-black text-[10px] leading-none text-blue-900">Ecobank</span>
                          <span className="text-[7px] font-bold mt-1">Direct</span>
                        </div>

                        {/* NRL */}
                        <div
                          onClick={() => setSelectedMethod('nrl')}
                          className={`cursor-pointer rounded-xl p-2.5 flex flex-col items-center justify-center border text-center transition ${
                            selectedMethod === 'nrl'
                              ? 'border-teal-500 bg-teal-50 text-teal-700'
                              : 'border-brand-cream bg-white/50 hover:border-stone-450 text-brand-dark/70'
                          }`}
                          title="NRL Wallet / Transfer"
                        >
                          <span className="font-sans font-black text-xs leading-none text-teal-655">NRL Pay</span>
                          <span className="text-[7px] font-bold mt-1">0% Frais</span>
                        </div>

                        {/* Credit Card */}
                        <div
                          onClick={() => setSelectedMethod('card')}
                          className={`cursor-pointer rounded-xl p-2.5 flex flex-col items-center justify-center border text-center transition ${
                            selectedMethod === 'card'
                              ? 'border-brand-brown bg-brand-brown/5 text-brand-Brown'
                              : 'border-brand-cream bg-white/50 hover:border-stone-450 text-brand-dark/70'
                          }`}
                        >
                          <CreditCard className="w-3.5 h-3.5 mx-auto" />
                          <span className="text-[7.5px] font-black mt-1">Cartes / Int</span>
                        </div>
                      </div>
                    </div>

                    {/* Checkout CTA */}
                    <button
                      onClick={handleStartCheckout}
                      className="w-full bg-brand-brown text-white py-3.5 rounded-full text-xs font-black uppercase tracking-wider hover:bg-brand-brown/95 transition shadow-md flex items-center justify-center space-x-1.5 cursor-pointer hover:scale-102 active:scale-95"
                    >
                      <Receipt className="w-3.5 h-3.5 text-white" />
                      <span>Confirmer et Payer ({getTotalPrice().toLocaleString()} F)</span>
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* Mobile money checkout number step */}
            {checkoutStep === 'phone' && (
              <motion.div
                key="phone-step"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="py-4 space-y-6"
              >
                <div className="flex items-center space-x-3 bg-white/80 p-4 rounded-xl border border-brand-cream">
                  <Smartphone className="w-5 h-5 text-brand-brown" />
                  <div>
                    <h4 className="text-xs font-bold text-brand-dark uppercase tracking-wider">Validation Mobile</h4>
                    <p className="text-[10px] text-brand-dark/60 leading-relaxed mt-0.5">Un code ou SMS sera envoyé à votre numéro pour approuver la transaction.</p>
                  </div>
                </div>

                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-brand-dark/50 uppercase block tracking-wider">Sélectionner votre Pays</label>
                    <div className="relative">
                      <select
                        value={selectedCountryCode}
                        onChange={(e) => {
                          setSelectedCountryCode(e.target.value);
                          setPhone('');
                        }}
                        className="w-full bg-white border border-stone-300 rounded-full py-2.5 px-4 pr-10 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark cursor-pointer appearance-none"
                      >
                        {AFRICAN_COUNTRIES.map((c, idx) => (
                          <option key={c.code + '-' + idx} value={c.code}>
                            {c.flag} {c.name} ({c.code})
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-brand-dark/70">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-[10px] tracking-wider text-brand-dark/50 uppercase block">Opérateur & Mode Sélectionné</label>
                    <div className="bg-white/80 p-3.5 rounded-xl border border-brand-cream flex items-center justify-between">
                      <span className="text-xs font-bold text-brand-dark uppercase tracking-wide">
                        {selectedMethod === 'wave' && '🟢 Wave Mobile Money'}
                        {selectedMethod === 'mtn' && '🟡 MTN Mobile Money (MoMo)'}
                        {selectedMethod === 'orange' && '🟠 Orange Money'}
                        {selectedMethod === 'tmoney' && '🔴 T-Money'}
                        {selectedMethod === 'moov' && '🔵 Moov Money'}
                        {selectedMethod === 'ecobank' && '🟣 Ecobank Mobile Pay'}
                        {selectedMethod === 'nrl' && '💰 NRL Pay / Transfert'}
                        {selectedMethod === 'card' && '💳 Carte Bancaire'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCheckoutStep('cart')}
                        className="text-xs text-brand-brown font-bold hover:underline"
                      >
                        Modifier
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-brand-dark/50 uppercase block tracking-wider">Votre numéro de téléphone *</label>
                    <div className="flex space-x-2">
                      <span className="bg-stone-100 border border-stone-200 text-xs font-bold rounded-full px-3.5 py-2.5 text-brand-dark flex items-center select-none uppercase tracking-wider space-x-1">
                        <span>{currentCountry.flag}</span>
                        <span>{currentCountry.code}</span>
                      </span>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder={`Ex: ${currentCountry.placeholder}`}
                        className="flex-1 bg-white border border-stone-300 rounded-full py-2 px-4 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark"
                      />
                    </div>
                    <p className="text-[9px] text-brand-brown font-bold tracking-widest mt-1 uppercase">
                      Réseaux locaux : {currentCountry.networks.join(' • ')}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-brand-brown hover:bg-brand-brown/95 text-white py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition"
                    >
                      Payer {getTotalPrice().toLocaleString()} FCFA
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* Verifying dynamic loader */}
            {checkoutStep === 'verifying' && (
              <motion.div
                key="verifying-step"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center space-y-4"
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full border-2 border-brand-cream border-t-brand-brown animate-spin" />
                  <span className="absolute top-3.5 left-3.5 text-sm">📲</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-brand-dark uppercase tracking-wider">En confirmation...</h4>
                  <p className="text-[10px] text-brand-dark/60 max-w-xs mt-1.5 leading-relaxed">Consultez votre mobile pour approuver la transaction avec votre code secret Mobile Money.</p>
                </div>
              </motion.div>
            )}

            {/* Checkout SUCCESS Screen */}
            {checkoutStep === 'success' && (
              <motion.div
                key="success-step"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-12 text-center"
              >
                <div className="w-16 h-16 bg-green-50 text-green-700 border border-green-200/50 rounded-full flex items-center justify-center mb-5">
                  <Check className="w-6 h-6 stroke-[3]" />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-brand-dark">Paiement Reçu ! 🎉</h3>
                <p className="text-xs text-brand-dark/71 mt-2 max-w-sm leading-relaxed">
                  Votre transaction de <span className="font-extrabold text-brand-brown">{getTotalPrice().toLocaleString()} FCFA</span> via {
                    { wave: 'Wave', mtn: 'MTN MoMo', orange: 'Orange Money', tmoney: 'T-Money', moov: 'Moov Money', ecobank: 'Ecobank Mobile Pay', nrl: 'NRL Pay', card: 'Carte Bancaire' }[selectedMethod]
                  } est confirmée.
                </p>
                <div className="bg-white p-4.5 rounded-xl border border-brand-cream mt-6 text-left w-full space-y-2 text-xs font-semibold">
                  <div className="flex justify-between">
                    <span className="text-brand-dark/50 uppercase text-[9px] tracking-wide">N° Transaction :</span>
                    <span className="font-mono text-brand-dark">#FA-{(100000 + Math.floor(Math.random() * 900000))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-dark/50 uppercase text-[9px] tracking-wide">Date :</span>
                    <span className="text-brand-dark">Aujourd'hui</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-dark/50 uppercase text-[9px] tracking-wide">Statut :</span>
                    <span className="text-green-700 font-bold">En cours d'expédition</span>
                  </div>
                </div>

                <div className="mt-8 space-y-2 w-full">
                  <button
                    onClick={() => {
                      onClearCart();
                      setCheckoutStep('cart');
                      onClose();
                    }}
                    className="w-full bg-brand-brown hover:bg-brand-brown/95 text-white font-bold py-3.5 rounded-full text-xs uppercase tracking-wider transition shadow-xs"
                  >
                    Retourner aux achats
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
