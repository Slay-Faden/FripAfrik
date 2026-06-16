import React, { useState, useEffect } from 'react';
import { User, Mail, MapPin, Calendar, Compass, Shield, LogOut, CheckCircle, RefreshCw, Moon, Sun, ShoppingBag, Eye, Heart, Key, Bell, Inbox, Star, Check } from 'lucide-react';
import { Product, Seller } from '../types';

interface ProfileScreenProps {
  currentUser: { email: string; name: string } | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  products: Product[];
  onSelectProduct: (p: Product) => void;
}

export default function ProfileScreen({
  currentUser,
  onOpenAuth,
  onLogout,
  isDarkMode,
  onToggleTheme,
  products,
  onSelectProduct,
}: ProfileScreenProps) {
  const [bio, setBio] = useState(() => {
    return localStorage.getItem('fripafrik_profile_bio') || 'Passionné de pièces vintage chinées avec soin et d\'upcycling créatif.';
  });
  const [city, setCity] = useState(() => {
    return localStorage.getItem('fripafrik_profile_city') || 'Abidjan';
  });
  const [phone, setPhone] = useState(() => {
    return localStorage.getItem('fripafrik_profile_phone') || '+225 07 123 4567';
  });
  const [isEditing, setIsEditing] = useState(false);

  // Load orders and withdrawals
  const [orders, setOrders] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('fripafrik_orders');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [withdrawals, setWithdrawals] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('fripafrik_withdrawals');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // withdrawal form states
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawPhone, setWithdrawPhone] = useState(() => {
    return localStorage.getItem('fripafrik_profile_phone') || '';
  });
  const [withdrawProvider, setWithdrawProvider] = useState('Wave');
  const [withdrawError, setWithdrawError] = useState('');
  const [withdrawSuccess, setWithdrawSuccess] = useState('');
  const [isProcessingWithdraw, setIsProcessingWithdraw] = useState(false);

  // Load and subscribe to notifications
  const [notifications, setNotifications] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('fripafrik_seller_notifications');
      const loaded = saved ? JSON.parse(saved) : [];
      if (currentUser) {
        return loaded.filter((n: any) => n.sellerName.toLowerCase() === currentUser.name.toLowerCase());
      }
      return [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    const reloadData = () => {
      try {
        const savedNotifs = localStorage.getItem('fripafrik_seller_notifications');
        const loadedNotifs = savedNotifs ? JSON.parse(savedNotifs) : [];
        if (currentUser) {
          setNotifications(loadedNotifs.filter((n: any) => n.sellerName.toLowerCase() === currentUser.name.toLowerCase()));
        } else {
          setNotifications([]);
        }

        const savedOrders = localStorage.getItem('fripafrik_orders');
        setOrders(savedOrders ? JSON.parse(savedOrders) : []);

        const savedWithdrawals = localStorage.getItem('fripafrik_withdrawals');
        setWithdrawals(savedWithdrawals ? JSON.parse(savedWithdrawals) : []);
      } catch (e) {}
    };

    window.addEventListener('fripafrik_notifications_updated', reloadData);
    window.addEventListener('fripafrik_withdrawals_updated', reloadData);
    return () => {
      window.removeEventListener('fripafrik_notifications_updated', reloadData);
      window.removeEventListener('fripafrik_withdrawals_updated', reloadData);
    };
  }, [currentUser]);

  // Compute seller earnings metrics
  const sellerOrders = currentUser ? orders.filter(o => o.items && o.items.some((it: any) => it.sellerName.toLowerCase() === currentUser.name.toLowerCase())) : [];
  
  const totalSalesRevenue = sellerOrders.reduce((total, order) => {
    const sellerItems = order.items.filter((it: any) => it.sellerName.toLowerCase() === currentUser?.name.toLowerCase());
    const itemTotal = sellerItems.reduce((acc: number, it: any) => acc + (it.price * it.quantity), 0);
    return total + itemTotal;
  }, 0);

  const sellerWithdrawals = currentUser ? withdrawals.filter((w: any) => w.sellerName.toLowerCase() === currentUser.name.toLowerCase()) : [];
  const totalWithdrawn = sellerWithdrawals.reduce((acc, w) => acc + (w.amount || 0), 0);
  
  const balance = totalSalesRevenue - totalWithdrawn;

  const handleRequestWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError('');
    setWithdrawSuccess('');

    const amt = parseFloat(withdrawAmount);
    if (isNaN(amt) || amt <= 0) {
      setWithdrawError('Veuillez entrer un montant de retrait valide.');
      return;
    }
    if (amt < 1000) {
      setWithdrawError('Le montant minimum de retrait est de 1 000 FCFA.');
      return;
    }
    if (amt > balance) {
      setWithdrawError(`Solde insuffisant. Votre solde disponible est de ${balance.toLocaleString()} FCFA.`);
      return;
    }
    if (!withdrawPhone) {
      setWithdrawError('Veuillez indiquer un numéro de téléphone Mobile Money.');
      return;
    }

    setIsProcessingWithdraw(true);

    setTimeout(() => {
      try {
        const fee = Math.round(amt * 0.05); // 5% withdrawal fee commission
        const received = amt - fee;         // 95% net amount

        const newWithdrawal = {
          id: 'WIT-' + Math.floor(100000 + Math.random() * 900000),
          sellerName: currentUser?.name || 'Inconnu',
          amount: amt,
          fee: fee,
          received: received,
          provider: withdrawProvider,
          phone: withdrawPhone,
          status: 'completed',
          createdAt: new Date().toLocaleString('fr-FR')
        };

        // Save withdrawal
        const savedWithdrawals = localStorage.getItem('fripafrik_withdrawals');
        const list = savedWithdrawals ? JSON.parse(savedWithdrawals) : [];
        list.unshift(newWithdrawal);
        localStorage.setItem('fripafrik_withdrawals', JSON.stringify(list));

        // Create notification for the seller
        const savedNotifs = localStorage.getItem('fripafrik_seller_notifications');
        const notifs = savedNotifs ? JSON.parse(savedNotifs) : [];
        const notifText = `📲 Retrait de ${amt.toLocaleString()} FCFA effectué avec succès ! Une commission automatique de 5% de retrait FripAfrik (${fee.toLocaleString()} FCFA) a été prélevée. Vous recevez ${received.toLocaleString()} FCFA sur votre compte ${withdrawProvider} (${withdrawPhone}) !`;
        
        notifs.unshift({
          id: 'notif-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9),
          sellerName: currentUser?.name || 'Inconnu',
          type: 'purchase',
          text: notifText,
          createdAt: new Date().toLocaleString('fr-FR'),
          read: false
        });
        localStorage.setItem('fripafrik_seller_notifications', JSON.stringify(notifs));

        // Dispatch events
        window.dispatchEvent(new Event('fripafrik_withdrawals_updated'));
        window.dispatchEvent(new Event('fripafrik_notifications_updated'));

        setWithdrawAmount('');
        setWithdrawSuccess(`Félicitations ! Retrait sécurisé en cours. Vous recevrez ${received.toLocaleString()} FCFA sur votre numéro ${withdrawPhone} via ${withdrawProvider} moins 5% de frais.`);
      } catch (err) {
        setWithdrawError('Une erreur est survenue lors du traitement.');
      } finally {
        setIsProcessingWithdraw(false);
      }
    }, 2000);
  };

  const handleMarkAllRead = () => {
    try {
      const saved = localStorage.getItem('fripafrik_seller_notifications');
      const loaded = saved ? JSON.parse(saved) : [];
      const updated = loaded.map((n: any) => {
        if (currentUser && n.sellerName.toLowerCase() === currentUser.name.toLowerCase()) {
          return { ...n, read: true };
        }
        return n;
      });
      localStorage.setItem('fripafrik_seller_notifications', JSON.stringify(updated));
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      window.dispatchEvent(new Event('fripafrik_notifications_updated'));
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearNotifications = () => {
    try {
      const saved = localStorage.getItem('fripafrik_seller_notifications');
      const loaded = saved ? JSON.parse(saved) : [];
      const updated = loaded.filter((n: any) => {
        if (currentUser && n.sellerName.toLowerCase() === currentUser.name.toLowerCase()) {
          return false;
        }
        return true;
      });
      localStorage.setItem('fripafrik_seller_notifications', JSON.stringify(updated));
      setNotifications([]);
      window.dispatchEvent(new Event('fripafrik_notifications_updated'));
    } catch (e) {
      console.error(e);
    }
  };
  const handleSaveBio = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('fripafrik_profile_bio', bio);
    localStorage.setItem('fripafrik_profile_city', city);
    localStorage.setItem('fripafrik_profile_phone', phone);
    setIsEditing(false);
  };

  // Find user's items
  const userProducts = currentUser 
    ? products.filter(p => p.seller.name.toLowerCase() === currentUser.name.toLowerCase())
    : [];

  return (
    <div className={`p-4 md:p-8 rounded-3xl transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-[#1b1915] border border-stone-800 text-stone-100' 
        : 'bg-white border border-brand-cream text-brand-dark'
    }`}>
      {!currentUser ? (
        <div className="text-center py-16 max-w-md mx-auto space-y-6">
          <div className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center text-3xl shadow-md ${
            isDarkMode ? 'bg-stone-800' : 'bg-brand-brown/10'
          }`}>
            👤
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold font-serif uppercase tracking-wider text-brand-brown">
              Mon Profil FripAfrik
            </h2>
            <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-stone-400' : 'text-brand-dark/70'}`}>
              Connectez-vous ou créez un compte en 2 secondes pour accéder à votre tableau de bord, gérer vos paires favorites, lister vos vêtements à vendre et suivre vos marchandages !
            </p>
          </div>
          <button
            onClick={onOpenAuth}
            className="w-full bg-brand-brown hover:bg-brand-brown/95 text-white py-3 rounded-full text-xs font-black uppercase tracking-widest transition shadow-md hover:scale-102 active:scale-95 cursor-pointer"
          >
            S'inscrire / Se Connecter
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          
          {/* Header Block with Avatar */}
          <div className="flex flex-col md:flex-row items-center gap-6 pb-8 border-b border-stone-200/50">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-brand-brown text-white text-3xl font-black uppercase flex items-center justify-center border-4 border-brand-cream/40 shadow-inner">
                {currentUser.name.charAt(0)}
              </div>
              <span className="absolute bottom-1 right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-white animate-pulse" />
            </div>

            <div className="flex-1 text-center md:text-left space-y-2">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <h2 className="text-2xl font-black font-serif uppercase tracking-wide text-brand-brown">
                  {currentUser.name}
                </h2>
                <span className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${
                  isDarkMode 
                    ? 'bg-amber-950/30 text-amber-500 border-amber-900/40' 
                    : 'bg-amber-50 text-brand-brown border-brand-cream'
                }`}>
                  <Shield className="w-3 h-3 fill-current" />
                  <span>Vendeur Certifié</span>
                </span>
              </div>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-x-4 gap-y-1 text-xs text-stone-500 font-semibold font-display">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-brand-brown" />
                  {currentUser.email}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-brown" />
                  {city}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-brand-brown" />
                  Membre depuis Juin 2026
                </span>
              </div>
            </div>

            <button
              onClick={onLogout}
              className={`px-4 py-2 rounded-full border text-[10px] font-black uppercase tracking-wider transition hover:scale-105 active:scale-95 cursor-pointer flex items-center space-x-1 bg-red-50/10 hover:bg-red-500 hover:text-white ${
                isDarkMode ? 'border-stone-800 text-stone-400' : 'border-stone-200 text-brand-dark/70'
              }`}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Changer de Compte</span>
            </button>
          </div>

          {/* Grid Information Fields and Custom Theme Config Block */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Bio / Edit Details */}
            <div className={`lg:col-span-2 space-y-4 p-6 rounded-2xl border ${
              isDarkMode ? 'bg-[#22201b] border-stone-800' : 'bg-stone-50/80 border-stone-100'
            }`}>
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-widest text-brand-brown flex items-center gap-1.5">
                  <User className="w-4 h-4" />
                  <span>Détails de ma boutique</span>
                </h3>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-[10px] uppercase font-black tracking-widest text-brand-brown underline cursor-pointer"
                  >
                    Modifier
                  </button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={handleSaveBio} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-wider font-extrabold text-stone-500">Ville de Vente</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-wider font-extrabold text-stone-500">Numéro de Contact (Mobile Money)</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-wider font-extrabold text-stone-500">Présentation / Bio</label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={3}
                      className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-brown text-brand-dark font-medium resize-none"
                    />
                  </div>
                  <div className="flex space-x-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="bg-stone-200 text-brand-dark px-3 py-1.5 rounded-full text-[9px] uppercase font-extrabold"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="bg-brand-brown text-white px-4 py-1.5 rounded-full text-[9px] uppercase font-extrabold shadow-sm"
                    >
                      Enregistrer
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4 text-xs font-semibold">
                  <p className={`italic leading-relaxed ${isDarkMode ? 'text-stone-300' : 'text-brand-dark/80'}`}>
                    « {bio} »
                  </p>
                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-stone-200/40 text-[11px]">
                    <div>
                      <span className="text-stone-500 block text-[9px] uppercase">Service de paiement</span>
                      <span className="text-brand-brown">Wave, Orange Money, MTN</span>
                    </div>
                    <div>
                      <span className="text-stone-500 block text-[9px] uppercase">Contact direct</span>
                      <span className="text-brand-dark font-mono">{phone}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick settings including Theme options */}
            <div className={`p-6 rounded-2xl border flex flex-col justify-between ${
              isDarkMode ? 'bg-[#22201b] border-stone-800' : 'bg-stone-50/80 border-stone-100'
            }`}>
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-brand-brown flex items-center gap-1.5">
                  <Compass className="w-4 h-4" />
                  <span>Préférences de l'application</span>
                </h3>

                <p className="text-[10px] text-stone-500 font-medium leading-relaxed">
                  Personnalisez l'affichage de votre terminal FripAfrik pour un maximum de confort visuel pendant vos marchandages.
                </p>

                {/* Theme toggle control */}
                <div className="space-y-2 pt-2">
                  <span className="text-[9px] uppercase tracking-wider font-extrabold text-stone-500 block">Thème de l'application</span>
                  <button
                    onClick={onToggleTheme}
                    className="w-full flex items-center justify-between p-3 rounded-full bg-white border border-stone-300/60 hover:border-brand-brown hover:bg-stone-50 transition cursor-pointer text-brand-dark text-xs font-bold"
                  >
                    <div className="flex items-center space-x-2">
                      {isDarkMode ? <Moon className="w-4 h-4 text-amber-500 fill-amber-500/20" /> : <Sun className="w-4 h-4 text-amber-500" />}
                      <span className="text-[11px] uppercase tracking-wide">
                        {isDarkMode ? "Mode Sombre Activé" : "Mode Clair Actif"}
                      </span>
                    </div>
                    <span className="bg-brand-brown/10 text-brand-brown text-[9px] font-black px-3 py-1 rounded-full uppercase">
                      Changer
                    </span>
                  </button>
                </div>
              </div>

              {/* Verified badge checklist */}
              <div className="mt-6 pt-4 border-t border-stone-200/40 space-y-1 text-[10px] font-bold text-stone-500 uppercase">
                <div className="flex items-center gap-1.5 text-brand-brown">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Marchand certifié FripAfrik</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Taux de réponse : Moins de 1h</span>
                </div>
              </div>
            </div>

          </div>

          {/* Mon Portefeuille de Vendeur & Retrait Direct (5% Commission System) */}
          <div className={`p-6 rounded-2xl border ${
            isDarkMode ? 'bg-[#22201b] border-stone-800 text-stone-100' : 'bg-stone-50/80 border-stone-100 text-brand-dark'
          }`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-200/40">
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-brand-brown flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4" />
                  <span>Mon Portefeuille de Vendeur</span>
                </h3>
                <p className="text-[10px] text-stone-500 font-semibold uppercase tracking-wider mt-0.5">
                  Gérez vos revenus de vente et vos demandes de retraits d'argent Mobile Money
                </p>
              </div>
              <span className="text-[9px] bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 font-black px-2.5 py-1 rounded-full uppercase border border-emerald-350/20">
                Frais de retrait stables (5%)
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
              {/* Wallet Summary metrics & withdrawal logs (7 cols) */}
              <div className="lg:col-span-7 space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  {/* Totals Sales */}
                  <div className="bg-white/40 dark:bg-[#2b2822]/40 p-4 rounded-xl border border-stone-200/60 dark:border-stone-800">
                    <span className="text-[8px] font-bold block text-stone-500 uppercase tracking-wider">Cagnotte Ventes</span>
                    <span className="text-sm font-black text-brand-dark dark:text-stone-100 block mt-1">
                      {totalSalesRevenue.toLocaleString()} F
                    </span>
                    <span className="text-[7.5px] text-stone-400 block mt-0.5 font-bold uppercase">
                      {sellerOrders.length} article(s) vendu(s)
                    </span>
                  </div>

                  {/* Total Withdrawals */}
                  <div className="bg-white/40 dark:bg-[#2b2822]/40 p-4 rounded-xl border border-stone-200/60 dark:border-stone-800">
                    <span className="text-[8px] font-bold block text-stone-500 uppercase tracking-wider">Total Retiré</span>
                    <span className="text-sm font-black text-stone-500 dark:text-stone-300 block mt-1">
                      {totalWithdrawn.toLocaleString()} F
                    </span>
                    <span className="text-[7.5px] text-stone-400 block mt-0.5 font-bold uppercase">
                      {sellerWithdrawals.length} demande(s)
                    </span>
                  </div>

                  {/* Net Available Balance */}
                  <div className="bg-amber-500/10 dark:bg-amber-950/20 p-4 rounded-xl border border-amber-500/20">
                    <span className="text-[8px] font-black text-amber-700 dark:text-amber-500 uppercase tracking-wider block">Solde Disponible</span>
                    <span className="text-base font-black text-brand-brown dark:text-brand-saffron block mt-1">
                      {balance.toLocaleString()} F CFA
                    </span>
                    <span className="text-[7.5px] text-amber-800/70 dark:text-amber-500/80 block mt-0.5 font-extrabold uppercase">
                      Retrait Express possible
                    </span>
                  </div>
                </div>

                {/* Historique des retraits */}
                <div className="space-y-2">
                  <span className="text-[9px] font-black uppercase tracking-wider text-stone-400 block">Historique de mes retraits</span>
                  
                  {sellerWithdrawals.length === 0 ? (
                    <div className="p-8 border border-dashed border-stone-200 dark:border-stone-800 rounded-xl text-center text-stone-400 text-[10px] font-bold uppercase tracking-wider">
                      Aucun retrait enregistré dans l'historique
                    </div>
                  ) : (
                    <div className="max-h-52 overflow-y-auto space-y-2 pr-1.5">
                      {sellerWithdrawals.map((w: any) => (
                        <div key={w.id} className="p-3 bg-white/40 dark:bg-[#1a1917]/40 border border-stone-200/50 dark:border-stone-800 rounded-xl flex items-center justify-between text-[10px]">
                          <div>
                            <div className="flex items-center space-x-1.5 font-mono text-[9px] font-bold">
                              <span className="text-brand-brown">{w.id}</span>
                              <span className="text-stone-400">•</span>
                              <span className="text-stone-400">{w.createdAt}</span>
                            </div>
                            <div className="mt-1 font-semibold text-brand-dark dark:text-stone-200">
                              Envoi vers {w.provider} ({w.phone})
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <span className="font-extrabold text-brand-brown dark:text-brand-saffron">-{w.amount.toLocaleString()} FCFA</span>
                            <div className="text-[8px] text-stone-400 font-bold uppercase mt-0.5">
                              Net reçu: {w.received.toLocaleString()} F • Commission 5%: {w.fee.toLocaleString()} F
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Withdrawal Request Form (5 cols) */}
              <div className="lg:col-span-5 bg-white/50 dark:bg-[#1e1c18]/50 p-5 rounded-2xl border border-stone-200/80 dark:border-stone-800 space-y-4">
                <div>
                  <span className="text-[10px] font-black uppercase text-brand-dark dark:text-stone-100 flex items-center gap-1">
                    💸 Retirer mon argent
                  </span>
                  <p className="text-[9.5px] text-stone-500 leading-normal mt-1">
                    Les fonds disponibles issus de vos ventes de vide-dressing peuvent être retirés instantanément vers votre compte de paiement Mobile Money africain.
                  </p>
                </div>

                <form onSubmit={handleRequestWithdrawal} className="space-y-4 text-xs font-semibold">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[8.5px] uppercase tracking-wider text-stone-500 font-bold">Moyen</label>
                      <select
                        value={withdrawProvider}
                        onChange={(e) => setWithdrawProvider(e.target.value)}
                        className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-800 rounded-lg px-2.5 py-1.5 text-xs text-brand-dark dark:text-stone-200 font-bold focus:outline-none cursor-pointer"
                      >
                        <option value="Wave">Wave</option>
                        <option value="Orange Money">Orange Money</option>
                        <option value="MTN MoMo">MTN MoMo</option>
                        <option value="Moov Flooz">Moov Flooz</option>
                        <option value="T-Money">T-Money</option>
                        <option value="Airtel Money">Airtel Money</option>
                        <option value="Ecobank Pay">Ecobank Pay</option>
                        <option value="NRL Pay">NRL Pay</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8.5px] uppercase tracking-wider text-stone-500 font-bold">Numéro Tél</label>
                      <input
                        type="text"
                        required
                        value={withdrawPhone}
                        onChange={(e) => setWithdrawPhone(e.target.value)}
                        placeholder="Ex: +225 07 12..."
                        className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-800 rounded-lg px-2.5 py-1.5 text-xs text-brand-dark dark:text-stone-200 font-bold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[8.5px] uppercase tracking-wider text-stone-500 font-bold">Montant (FCFA)</label>
                      <button
                        type="button"
                        onClick={() => setWithdrawAmount(balance.toString())}
                        className="text-[8.5px] text-brand-brown underline uppercase font-bold"
                      >
                        Tout retirer ({balance.toLocaleString()} F)
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        required
                        min="1000"
                        value={withdrawAmount}
                        onChange={(e) => {
                          setWithdrawAmount(e.target.value);
                          setWithdrawError('');
                        }}
                        placeholder="Min 1000 FCFA"
                        className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-800 rounded-lg px-3 py-2 text-xs text-brand-dark dark:text-stone-200 font-black focus:outline-none focus:ring-1 focus:ring-brand-brown"
                      />
                      <span className="absolute right-3 top-2 text-[9px] text-stone-400 font-bold">FCFA</span>
                    </div>
                  </div>

                  {withdrawAmount && !isNaN(parseFloat(withdrawAmount)) && parseFloat(withdrawAmount) > 0 && (
                    <div className="p-2 py-2.5 bg-amber-500/5 dark:bg-amber-500/10 rounded-lg border border-amber-500/20 text-[9px] font-medium leading-relaxed text-stone-600 dark:text-stone-300">
                      ⚖️ <strong>Détail du versement :</strong>
                      <div className="flex justify-between mt-1">
                        <span>Montant débité :</span>
                        <span className="font-bold">{parseFloat(withdrawAmount).toLocaleString()} F</span>
                      </div>
                      <div className="flex justify-between text-yellow-700 dark:text-amber-500">
                        <span>Frais administrative de 5% :</span>
                        <span className="font-bold">-{Math.round(parseFloat(withdrawAmount) * 0.05).toLocaleString()} F</span>
                      </div>
                      <div className="flex justify-between text-emerald-800 dark:text-emerald-400 border-t border-dashed border-stone-200 dark:border-stone-800 pt-1 mt-1 font-bold">
                        <span>Montant net envoyé :</span>
                        <span className="text-[10.5px] font-black">{(parseFloat(withdrawAmount) - Math.round(parseFloat(withdrawAmount) * 0.05)).toLocaleString()} F CFA</span>
                      </div>
                    </div>
                  )}

                  {withdrawError && (
                    <div className="text-[10px] text-red-650 bg-red-500/5 p-2 rounded-lg border border-red-500/20 font-bold flex items-center space-x-1.5">
                      <span>⚠️ {withdrawError}</span>
                    </div>
                  )}

                  {withdrawSuccess && (
                    <div className="text-[10px] text-green-700 dark:text-green-500 bg-green-500/5 p-3 rounded-lg border border-green-500/20 font-bold leading-normal">
                      <span>🎉 {withdrawSuccess}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isProcessingWithdraw || balance < 1000}
                    className={`w-full py-2.5 rounded-full text-[10px] uppercase font-black tracking-widest transition flex items-center justify-center space-x-1.5 ${
                      balance < 1000 
                        ? 'bg-stone-200 dark:bg-stone-800 text-stone-400 cursor-not-allowed'
                        : 'bg-brand-brown hover:bg-brand-brown/95 text-white shadow-md active:scale-97 cursor-pointer'
                    }`}
                  >
                    {isProcessingWithdraw ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Envoi sécurisé...</span>
                      </>
                    ) : (
                      <span>Lancer la demande de retrait</span>
                    )}
                  </button>
                  {balance < 1000 && (
                    <span className="text-[8px] text-center block text-stone-400 uppercase font-black tracking-wider">
                      Solde minimum de 1 000 FCFA pour pouvoir retirer
                    </span>
                  )}
                </form>
              </div>
            </div>
          </div>

          {/* Notifications de ma boutique */}
          <div className={`p-6 rounded-2xl border ${
            isDarkMode ? 'bg-[#22201b] border-stone-800' : 'bg-stone-50/80 border-stone-100'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200/40">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Bell className="w-5 h-5 text-brand-brown" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 w-2.5 h-2.5 rounded-full border-2 border-white animate-pulse" />
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-brand-brown">
                    Alertes & Activités de ma boutique
                  </h3>
                  <p className="text-[10px] text-stone-500 font-medium">
                    {notifications.length} notification{notifications.length > 1 ? 's' : ''} • {notifications.filter(n => !n.read).length} non-lue{notifications.filter(n => !n.read).length > 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              {notifications.length > 0 && (
                <div className="flex items-center space-x-3 text-[10px] font-black uppercase tracking-wider">
                  <button
                    onClick={handleMarkAllRead}
                    className="text-brand-brown hover:underline cursor-pointer flex items-center space-x-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Tout marquer comme lu</span>
                  </button>
                  <span className="text-stone-300">|</span>
                  <button
                    onClick={handleClearNotifications}
                    className="text-red-650 hover:underline cursor-pointer flex items-center space-x-1"
                  >
                    <Inbox className="w-3.5 h-3.5" />
                    <span>Effacer tout</span>
                  </button>
                </div>
              )}
            </div>

            <div className="pt-4">
              {notifications.length > 0 ? (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3.5 rounded-xl border flex items-start justify-between gap-4 transition duration-200 ${
                        n.read
                          ? isDarkMode ? 'bg-stone-900/40 border-stone-850/50 text-stone-300' : 'bg-stone-100/30 border-stone-200/40 text-stone-600'
                          : isDarkMode ? 'bg-amber-950/20 border-amber-900/30 text-white' : 'bg-amber-50/50 border-brand-cream/40 text-neutral-900'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          n.type === 'purchase'
                            ? 'bg-emerald-500/10 text-emerald-500'
                            : 'bg-amber-500/10 text-amber-500'
                        }`}>
                          {n.type === 'purchase' ? (
                            <ShoppingBag className="w-4 h-4" />
                          ) : (
                            <Star className="w-4 h-4 fill-current" />
                          )}
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-semibold leading-relaxed">
                            {n.text}
                          </p>
                          <span className="text-[9px] text-stone-400 block mt-1 font-mono font-bold">
                            {n.createdAt}
                          </span>
                        </div>
                      </div>

                      {!n.read && (
                        <span className="w-2.5 h-2.5 bg-brand-brown rounded-full shrink-0 mt-1.5 animate-pulse" />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 space-y-2">
                  <div className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center ${
                    isDarkMode ? 'bg-stone-800' : 'bg-stone-100'
                  }`}>
                    <Bell className="w-5 h-5 text-stone-400" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-brand-dark dark:text-white uppercase text-center">Aucune activité</h4>
                    <p className="text-[10px] text-stone-500 max-w-xs mx-auto leading-relaxed mt-1 text-center">
                      Une fois qu'un client effectue un achat ou vous attribue une note, l'alerte apparaîtra immédiatement ici avec ses détails ! Pour tester, achetez un vêtement ou laissez une note.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Ma Boutique: Listed products section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black font-serif uppercase tracking-wider text-brand-brown flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                <span>Mes Pépites en Vente ({userProducts.length})</span>
              </h3>
              <p className="text-[10px] font-bold uppercase tracking-widest text-stone-500 leading-none">
                Mise en vente simplifiée
              </p>
            </div>

            {userProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {userProducts.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => onSelectProduct(p)}
                    className="group bg-white rounded-xl border border-stone-200 overflow-hidden cursor-pointer hover:shadow-lg hover:border-brand-brown/40 transition duration-300"
                  >
                    <div className="relative aspect-square bg-stone-50">
                      <img
                        src={p.image}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute bottom-2 left-2 bg-brand-brown text-white text-[9px] font-black px-2 py-0.5 rounded uppercase font-display">
                        {p.size}
                      </span>
                    </div>
                    <div className="p-3 space-y-1 text-left">
                      <h4 className="text-[10px] text-stone-400 font-extrabold uppercase truncate">{p.brand}</h4>
                      <h3 className="text-xs font-black text-brand-dark uppercase truncate">{p.title}</h3>
                      <div className="flex justify-between items-center pt-2">
                        <span className="text-xs font-black text-brand-brown">{p.price.toLocaleString()} F CFA</span>
                        <div className="flex items-center gap-2 text-[9px] font-bold text-stone-400">
                          <span className="flex items-center"><Eye className="w-3 h-3 mr-0.5" />{p.views}</span>
                          <span className="flex items-center"><Heart className="w-3 h-3 mr-0.5" />{p.likes}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 rounded-2xl bg-stone-100/40 p-6 border border-dashed border-stone-200 max-w-sm mx-auto space-y-4">
                <span className="text-4xl">👜</span>
                <div>
                  <h4 className="text-xs font-black text-brand-dark uppercase tracking-wide">Aucune pépite répertoriée</h4>
                  <p className="text-[10px] text-stone-500 leading-relaxed mt-1">Vous n'avez pas encore publié d'habits à vendre. Cliquez sur le bouton "Vendre" de la barre de navigation pour lister votre premier trésor !</p>
                </div>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
